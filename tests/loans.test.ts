import { expect, test } from 'vitest';
import {
  lendBook,
  overdueLoans,
  renewLoan,
  returnBook,
} from '../src/loans.ts';
import type { Library } from '../src/types.ts';

const MEMBER = 1;
const OTHER = 2;

function createLibrary(): Library {
  return {
    books: [1, 2, 3, 4].map((id) => ({
      id,
      title: `Libro ${id}`,
    })),
    members: [
      { id: MEMBER, name: 'Persona 1', email: 'persona1@example.com' },
      { id: OTHER, name: 'Persona 2', email: 'persona2@example.com' },
    ],
    loans: [],
  };
}

test('un préstamo dura 21 días', () => {
  const loan = lendBook(createLibrary(), 1, MEMBER, '2026-10-05');

  expect(loan.dueOn).toBe('2026-10-26');
});

test('no presta un libro que ya está prestado', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');

  expect(() => lendBook(library, 1, OTHER, '2026-10-06')).toThrow(
    'El libro ya está prestado',
  );
});

test('no presta más de 3 libros a la misma persona', () => {
  const library = createLibrary();
  for (const id of [1, 2, 3]) {
    lendBook(library, id, MEMBER, '2026-10-05');
  }

  expect(() => lendBook(library, 4, MEMBER, '2026-10-05')).toThrow(
    'Ya tiene 3 libros prestados',
  );
});

test('un libro devuelto se puede prestar otra vez', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');
  returnBook(library, 1, '2026-10-10');

  const loan = lendBook(library, 1, OTHER, '2026-10-10');

  expect(loan.memberId).toBe(OTHER);
});

test('el día del vencimiento todavía no hay retraso', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');

  expect(overdueLoans(library, '2026-10-26')).toEqual([]);
  expect(overdueLoans(library, '2026-10-27')).toHaveLength(1);
});

test('renovar da 14 días desde el día de la renovación', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');

  const loan = renewLoan(library, 1, '2026-10-20');

  expect(loan.dueOn).toBe('2026-11-03');
});

test('solo se puede renovar 2 veces', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');
  renewLoan(library, 1, '2026-10-20');
  renewLoan(library, 1, '2026-11-01');

  expect(() => renewLoan(library, 1, '2026-11-10')).toThrow(
    'Ya se ha renovado 2 veces',
  );
});

test('con retraso se puede renovar hasta el séptimo día', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');

  const loan = renewLoan(library, 1, '2026-11-02');

  expect(loan.dueOn).toBe('2026-11-16');
});

test('no se renueva con más de una semana de retraso', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');

  expect(() => renewLoan(library, 1, '2026-11-03')).toThrow(
    'Lleva más de una semana de retraso',
  );
});

test('no se renueva un libro que no está prestado', () => {
  expect(() => renewLoan(createLibrary(), 1, '2026-10-05')).toThrow(
    'El libro no está prestado',
  );
});

test('renovar pronto no adelanta la devolución', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');

  const loan = renewLoan(library, 1, '2026-10-06');

  expect(loan.dueOn).toBe('2026-10-26');
});

test('si la fecha no cambia, no cuenta como renovación', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');
  // Antes del día 12 y justo el 12, la fecha sigue siendo el 26.
  renewLoan(library, 1, '2026-10-06');
  renewLoan(library, 1, '2026-10-12');

  renewLoan(library, 1, '2026-10-20');
  const loan = renewLoan(library, 1, '2026-11-01');

  expect(loan.dueOn).toBe('2026-11-15');
  expect(loan.renewals).toBe(2);
});

test('no repite número si se ha borrado un préstamo antiguo', () => {
  const library = createLibrary();
  lendBook(library, 1, MEMBER, '2026-10-05');
  lendBook(library, 2, MEMBER, '2026-10-05');
  library.loans.shift();

  const loan = lendBook(library, 3, OTHER, '2026-10-06');

  expect(library.loans.map((item) => item.id)).toEqual([2, 3]);
  expect(loan.id).toBe(3);
});
