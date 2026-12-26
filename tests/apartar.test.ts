import { expect, test } from 'vitest';
import { lendBook, returnBook } from '../src/loans.ts';
import { reserveBook } from '../src/reservations.ts';
import type { Library } from '../src/types.ts';

// La persona 1 devuelve el libro 1, que han reservado la 2 y la 3.
function createLibrary(): Library {
  const library: Library = {
    books: [1, 2, 3, 4].map((id) => ({ id, title: `Libro ${id}` })),
    members: [],
    loans: [],
  };
  lendBook(library, 1, 1, '2026-09-20');
  reserveBook(library, 1, 2, '2026-10-01');
  reserveBook(library, 1, 3, '2026-10-02');
  returnBook(library, 1, '2026-10-05');
  return library;
}

test('al devolverlo se aparta 3 días para la primera', () => {
  const library = createLibrary();

  expect(library.reservations?.[0].heldUntil).toBe('2026-10-08');
  expect(library.reservations?.[1].heldUntil).toBeUndefined();
});

test('solo la primera de la cola puede llevárselo', () => {
  const library = createLibrary();

  for (const member of [1, 3, 4]) {
    expect(() => lendBook(library, 1, member, '2026-10-06')).toThrow(
      'El libro está apartado para otra persona',
    );
  }
});

test('al llevárselo sale de la cola', () => {
  const library = createLibrary();

  const loan = lendBook(library, 1, 2, '2026-10-08');

  expect(loan.memberId).toBe(2);
  expect(library.reservations?.map((r) => r.memberId)).toEqual([3]);
});

test('con 3 libros no puede recogerlo y conserva el turno', () => {
  const library = createLibrary();
  for (const id of [2, 3, 4]) lendBook(library, id, 2, '2026-10-05');

  expect(() => lendBook(library, 1, 2, '2026-10-06')).toThrow(
    'Ya tiene 3 libros prestados',
  );
  expect(library.reservations?.[0].memberId).toBe(2);
});

test('un libro apartado se puede reservar', () => {
  const library = createLibrary();

  reserveBook(library, 1, 4, '2026-10-06');

  expect(library.reservations).toHaveLength(3);
});
