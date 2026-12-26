import { expect, test } from 'vitest';
import {
  lendBook,
  overdueLoans,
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
