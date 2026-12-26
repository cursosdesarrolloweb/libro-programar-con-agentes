import { expect, test } from 'vitest';
import { lendBook, returnBook } from '../src/loans.ts';
import {
  bookQueue,
  cancelReservation,
  reserveBook,
} from '../src/reservations.ts';
import type { Library } from '../src/types.ts';

// Devuelto el lunes 5 de octubre, con la persona 2 y la 3 en cola.
function createLibrary(): Library {
  const library: Library = {
    books: [{ id: 1, title: 'Libro 1' }],
    members: [],
    loans: [],
  };
  lendBook(library, 1, 1, '2026-09-20');
  reserveBook(library, 1, 2, '2026-10-01');
  reserveBook(library, 1, 3, '2026-10-02');
  returnBook(library, 1, '2026-10-05');
  return library;
}

function turn(library: Library, today: string) {
  const [next] = bookQueue(library, 1, today);
  return next && [next.memberId, next.heldUntil];
}

test('el tercer día todavía es su turno', () => {
  expect(turn(createLibrary(), '2026-10-08')).toEqual([
    2,
    '2026-10-08',
  ]);
});

test('el cuarto día pasa a la siguiente', () => {
  expect(turn(createLibrary(), '2026-10-09')).toEqual([
    3,
    '2026-10-11',
  ]);
});

test('el plazo no depende del día en que se mire', () => {
  expect(turn(createLibrary(), '2026-10-11')).toEqual([
    3,
    '2026-10-11',
  ]);
});

test('si no viene nadie, queda disponible', () => {
  const library = createLibrary();

  const loan = lendBook(library, 1, 4, '2026-10-12');

  expect(loan.memberId).toBe(4);
  expect(library.reservations).toEqual([]);
});

test('quien pierde el turno puede volver a la cola', () => {
  const library = createLibrary();

  reserveBook(library, 1, 2, '2026-10-09');

  expect(bookQueue(library, 1, '2026-10-09')).toMatchObject([
    { memberId: 3 },
    { memberId: 2 },
  ]);
});

test('si cancela quien lo tiene apartado, empieza otro plazo', () => {
  const library = createLibrary();

  cancelReservation(library, 1, 2, '2026-10-06');

  expect(turn(library, '2026-10-06')).toEqual([3, '2026-10-09']);
});

test('si cancela otra persona, el plazo no cambia', () => {
  const library = createLibrary();

  cancelReservation(library, 1, 3, '2026-10-06');

  expect(turn(library, '2026-10-06')).toEqual([2, '2026-10-08']);
});
