import { expect, test } from 'vitest';
import {
  cancelReservation,
  reserveBook,
} from '../src/reservations.ts';
import type { Library } from '../src/types.ts';

// El libro 1 lo tiene la persona 1; la 2 y la 3 lo han reservado.
function createLibrary(): Library {
  const library: Library = {
    books: [{ id: 1, title: 'Libro 1' }],
    members: [],
    loans: [
      {
        id: 1,
        bookId: 1,
        memberId: 1,
        lentOn: '2026-09-20',
        dueOn: '2026-10-11',
        returnedOn: null,
      },
    ],
  };
  reserveBook(library, 1, 2, '2026-10-01');
  reserveBook(library, 1, 3, '2026-10-02');
  return library;
}

function queue(library: Library) {
  return library.reservations?.map((item) => item.memberId);
}

test('cancelar saca a esa persona de la cola', () => {
  const library = createLibrary();

  cancelReservation(library, 1, 2, '2026-10-03');

  expect(queue(library)).toEqual([3]);
});

test('no se cancela una reserva que no existe', () => {
  const library = createLibrary();

  expect(() =>
    cancelReservation(library, 1, 4, '2026-10-03'),
  ).toThrow('No ha reservado ese libro');
  expect(queue(library)).toEqual([2, 3]);
});
