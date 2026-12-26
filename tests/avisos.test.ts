import { expect, test } from 'vitest';
import { overdueNotices } from '../src/notices.ts';
import type { Library, Loan } from '../src/types.ts';

const MEMBER = 1;
const OTHER = 2;
const TODAY = '2026-10-10';

function loan(bookId: number, memberId: number, dueOn: string): Loan {
  return {
    id: bookId,
    bookId,
    memberId,
    lentOn: '2026-09-01',
    dueOn,
    returnedOn: null,
  };
}

function createLibrary(loans: Loan[]): Library {
  return {
    books: [1, 2, 3].map((id) => ({ id, title: `Libro ${id}` })),
    members: [
      { id: MEMBER, name: 'Persona 1', email: 'persona1@example.com' },
      { id: OTHER, name: 'Persona 2', email: 'persona2@example.com' },
    ],
    loans,
  };
}

test('el correo de un solo libro, en singular', () => {
  const library = createLibrary([loan(1, OTHER, '2026-10-05')]);

  expect(overdueNotices(library, TODAY)).toEqual([
    `Para: persona2@example.com
Asunto: Tiene un libro pendiente de devolver

Hola, Persona 2:

Le recordamos que tiene un libro pendiente de devolver:

- Libro 1 (fecha límite: 5/10/2026)

Puede traerlo de lunes a sábado, de 17:00 a 20:00.

Gracias,
La biblioteca`,
  ]);
});

test('varios libros van en un solo correo, en plural', () => {
  const library = createLibrary([
    loan(1, MEMBER, '2026-10-05'),
    loan(2, MEMBER, '2026-10-09'),
  ]);

  const notices = overdueNotices(library, TODAY);

  expect(notices).toHaveLength(1);
  expect(notices[0]).toContain(
    'Asunto: Tiene libros pendientes de devolver',
  );
  expect(notices[0]).toContain(
    '- Libro 1 (fecha límite: 5/10/2026)\n' +
      '- Libro 2 (fecha límite: 9/10/2026)',
  );
  expect(notices[0]).toContain('Puede traerlos');
});

test('un correo para cada persona, solo con sus libros', () => {
  const library = createLibrary([
    loan(1, MEMBER, '2026-10-05'),
    loan(2, OTHER, '2026-10-05'),
  ]);

  const [first, second, ...rest] = overdueNotices(library, TODAY);

  expect(rest).toEqual([]);
  expect(first).toContain('Para: persona1@example.com');
  expect(first).not.toContain('Libro 2');
  expect(second).toContain('Para: persona2@example.com');
  expect(second).not.toContain('Libro 1');
});

test('dice que está reservado, sin decir quién', () => {
  const library = createLibrary([
    loan(1, OTHER, '2026-10-05'),
    loan(2, OTHER, '2026-10-05'),
  ]);
  library.reservations = [
    { bookId: 1, memberId: MEMBER, reservedOn: '2026-10-01' },
  ];

  const [notice] = overdueNotices(library, TODAY);

  expect(notice).toContain(
    '- Libro 1 (fecha límite: 5/10/2026). Está reservado.\n' +
      '- Libro 2 (fecha límite: 5/10/2026)\n',
  );
  expect(notice).not.toMatch(/Persona 1|persona1@/);
});

test('no incluye los que vencen hoy ni los devueltos', () => {
  const library = createLibrary([
    loan(1, OTHER, '2026-10-05'),
    loan(2, OTHER, TODAY),
    { ...loan(3, OTHER, '2026-10-01'), returnedOn: '2026-10-02' },
  ]);

  const [notice] = overdueNotices(library, TODAY);

  expect(notice).toContain('Libro 1');
  expect(notice).not.toMatch(/Libro [23]/);
});

test('sin retrasos no hay correos', () => {
  const library = createLibrary([loan(1, OTHER, TODAY)]);

  expect(overdueNotices(library, TODAY)).toEqual([]);
});
