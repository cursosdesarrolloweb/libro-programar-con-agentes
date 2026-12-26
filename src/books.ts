import { formatDate } from './dates.ts';
import { bookQueue } from './reservations.ts';
import type { Book, Library } from './types.ts';

// Quita mayúsculas y tildes, pero conserva la ñ.
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300\u0301\u0308]/g, '')
    .normalize('NFC')
    .toLowerCase();
}

export function bookStatus(
  library: Library,
  bookId: number,
  today: string,
): string {
  const queue = bookQueue(library, bookId, today);
  const loan = library.loans.find(
    (item) => item.bookId === bookId && !item.returnedOn,
  );
  const heldUntil = queue[0]?.heldUntil;
  let status = 'disponible';
  if (loan) status = `prestado hasta el ${formatDate(loan.dueOn)}`;
  else if (heldUntil) {
    status = `apartado hasta el ${formatDate(heldUntil)}`;
  }
  if (queue.length === 0) return status;
  const noun = queue.length === 1 ? 'reserva' : 'reservas';
  return `${status}, ${queue.length} ${noun}`;
}

export function searchBooks(library: Library, text: string): Book[] {
  const wanted = normalize(text);
  return library.books.filter((book) =>
    normalize(book.title).includes(wanted),
  );
}
