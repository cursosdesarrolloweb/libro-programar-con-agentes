import { expect, test } from 'vitest';
import { bookStatus } from '../src/books.ts';
import { lendBook, returnBook } from '../src/loans.ts';
import { reserveBook } from '../src/reservations.ts';
import type { Library } from '../src/types.ts';

function createLibrary(): Library {
  const library: Library = {
    books: [{ id: 1, title: 'Libro 1' }],
    members: [],
    loans: [],
  };
  lendBook(library, 1, 1, '2026-10-05');
  return library;
}

test('prestado sin reservas', () => {
  expect(bookStatus(createLibrary(), 1, '2026-10-06')).toBe(
    'prestado hasta el 26/10/2026',
  );
});

test('prestado con reservas', () => {
  const library = createLibrary();
  reserveBook(library, 1, 2, '2026-10-06');

  expect(bookStatus(library, 1, '2026-10-06')).toBe(
    'prestado hasta el 26/10/2026, 1 reserva',
  );
});

test('apartado y, al caducar todo, disponible', () => {
  const library = createLibrary();
  reserveBook(library, 1, 2, '2026-10-06');
  reserveBook(library, 1, 3, '2026-10-06');
  returnBook(library, 1, '2026-10-10');

  expect(bookStatus(library, 1, '2026-10-10')).toBe(
    'apartado hasta el 13/10/2026, 2 reservas',
  );
  expect(bookStatus(library, 1, '2026-10-17')).toBe('disponible');
});
