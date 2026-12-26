import { expect, test } from 'vitest';
import { lendBook, renewLoan } from '../src/loans.ts';
import {
  cancelReservation,
  reserveBook,
} from '../src/reservations.ts';
import type { Library } from '../src/types.ts';

function createLibrary(): Library {
  const library: Library = {
    books: [{ id: 1, title: 'Libro 1' }],
    members: [],
    loans: [],
  };
  lendBook(library, 1, 1, '2026-10-05');
  reserveBook(library, 1, 2, '2026-10-06');
  return library;
}

test('no se renueva un libro reservado', () => {
  const library = createLibrary();

  expect(() => renewLoan(library, 1, '2026-10-20')).toThrow(
    'El libro está reservado',
  );
  expect(library.loans[0].dueOn).toBe('2026-10-26');
});

test('se puede renovar si se cancela la reserva', () => {
  const library = createLibrary();
  cancelReservation(library, 1, 2, '2026-10-07');

  const loan = renewLoan(library, 1, '2026-10-20');

  expect(loan.dueOn).toBe('2026-11-03');
});
