import { expect, test } from 'vitest';
import { lendBook } from '../src/loans.ts';
import { reserveBook } from '../src/reservations.ts';
import type { Library } from '../src/types.ts';

const MEMBER = 1;
const OTHER = 2;
const THIRD = 3;

// El libro 1 lo tiene Persona 1 y el 2 está disponible.
function createLibrary(): Library {
  const library: Library = {
    books: [
      { id: 1, title: 'Libro 1' },
      { id: 2, title: 'Libro 2' },
    ],
    members: [
      { id: MEMBER, name: 'Persona 1', email: 'persona1@example.com' },
      { id: OTHER, name: 'Persona 2', email: 'persona2@example.com' },
      { id: THIRD, name: 'Persona 3', email: 'persona3@example.com' },
    ],
    loans: [],
  };
  lendBook(library, 1, MEMBER, '2026-10-05');
  return library;
}

test('se puede reservar un libro prestado', () => {
  const library = createLibrary();

  reserveBook(library, 1, OTHER, '2026-10-06');

  expect(library.reservations).toEqual([
    { bookId: 1, memberId: OTHER, reservedOn: '2026-10-06' },
  ]);
});

test('la cola sigue el orden de llegada', () => {
  const library = createLibrary();

  reserveBook(library, 1, THIRD, '2026-10-06');
  reserveBook(library, 1, OTHER, '2026-10-06');

  expect(library.reservations?.map((r) => r.memberId)).toEqual([
    THIRD,
    OTHER,
  ]);
});

test('no se reserva un libro disponible', () => {
  expect(() =>
    reserveBook(createLibrary(), 2, OTHER, '2026-10-06'),
  ).toThrow('El libro no está prestado');
});

test('no se reserva el libro que ya se tiene', () => {
  expect(() =>
    reserveBook(createLibrary(), 1, MEMBER, '2026-10-06'),
  ).toThrow('Ya tiene ese libro prestado');
});

test('no se reserva dos veces el mismo libro', () => {
  const library = createLibrary();
  reserveBook(library, 1, OTHER, '2026-10-06');

  expect(() => reserveBook(library, 1, OTHER, '2026-10-07')).toThrow(
    'Ya ha reservado ese libro',
  );
  expect(library.reservations).toHaveLength(1);
});
