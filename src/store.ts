import { readFileSync, writeFileSync } from 'node:fs';
import type { Library } from './types.ts';

export function loadLibrary(file: string): Library {
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function saveLibrary(file: string, library: Library) {
  writeFileSync(file, JSON.stringify(library, null, 2) + '\n');
}
