import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { saveLibrary } from '../src/store.ts';

const CLI = resolve('src/cli.ts');
let folder: string;

// El programa guarda los datos: se prueba en una carpeta temporal.
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'library-'));
  mkdirSync(join(folder, 'data'));
  saveLibrary(join(folder, 'data/library.json'), {
    books: [
      { id: 1, title: 'El Quijote' },
      { id: 2, title: 'La colmena' },
    ],
    members: [],
    loans: [
      {
        id: 1,
        bookId: 2,
        memberId: 1,
        lentOn: '2026-09-14',
        dueOn: '2026-10-05',
        returnedOn: null,
      },
    ],
  });
});

afterEach(() => rmSync(folder, { recursive: true }));

test.each([
  ['QUIJÓTE', '1 · El Quijote · disponible'],
  ['colmena', '2 · La colmena · prestado hasta el 5/10/2026'],
  ['dracula', 'No hay ningún libro con ese título'],
])('buscar %s muestra: %s', (text, expected) => {
  const output = execFileSync(
    process.execPath,
    [CLI, 'buscar', text],
    { cwd: folder, encoding: 'utf8' },
  );

  expect(output).toBe(`${expected}\n`);
});
