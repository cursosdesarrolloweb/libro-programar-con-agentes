import type { Book, Library } from './types.ts';

// Quita mayúsculas y tildes, pero conserva la ñ.
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300\u0301\u0308]/g, '')
    .normalize('NFC')
    .toLowerCase();
}

export function searchBooks(library: Library, text: string): Book[] {
  const wanted = normalize(text);
  return library.books.filter((book) =>
    normalize(book.title).includes(wanted),
  );
}
