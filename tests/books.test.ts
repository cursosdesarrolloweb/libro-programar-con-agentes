import { expect, test } from 'vitest';
import { searchBooks } from '../src/books.ts';
import type { Library } from '../src/types.ts';

const library: Library = {
  books: [
    { id: 1, title: 'El Quijote' },
    { id: 2, title: 'La colmena' },
    { id: 3, title: 'El año' },
  ],
  members: [],
  loans: [],
};

function ids(text: string): number[] {
  return searchBooks(library, text).map((book) => book.id);
}

test('busca sin distinguir mayúsculas ni tildes', () => {
  expect(ids('QUIJÓTE')).toEqual([1]);
});

test('busca una parte del título', () => {
  expect(ids('el')).toEqual([1, 3]);
});

test('distingue la ñ de la n', () => {
  expect(ids('ano')).toEqual([]);
});
