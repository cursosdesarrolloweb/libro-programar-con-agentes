import { searchBooks } from './books.ts';
import { formatDate } from './dates.ts';
import {
  lendBook,
  overdueLoans,
  renewLoan,
  returnBook,
} from './loans.ts';
import { loadLibrary, saveLibrary } from './store.ts';

const FILE = 'data/library.json';
const today = Temporal.Now.plainDateISO().toString();
const [command, ...ids] = process.argv.slice(2);
const [first, second] = ids.map(Number);

const library = loadLibrary(FILE);

if (command === 'prestar') {
  const loan = lendBook(library, first, second, today);
  console.log(`Prestado hasta el ${loan.dueOn}`);
} else if (command === 'devolver') {
  returnBook(library, first, today);
  console.log('Devuelto');
} else if (command === 'renovar') {
  const loan = renewLoan(library, first, today);
  console.log(`Renovado hasta el ${loan.dueOn}`);
} else if (command === 'retrasos') {
  for (const loan of overdueLoans(library, today)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const member = library.members.find(
      (m) => m.id === loan.memberId,
    );
    console.log(`${book?.title}: ${member?.email}, ${loan.dueOn}`);
  }
} else if (command === 'buscar') {
  const books = searchBooks(library, ids.join(' '));
  if (books.length === 0) {
    console.log('No hay ningún libro con ese título');
  }
  for (const book of books) {
    const loan = library.loans.find(
      (l) => l.bookId === book.id && !l.returnedOn,
    );
    const status = loan
      ? `prestado hasta el ${formatDate(loan.dueOn)}`
      : 'disponible';
    console.log(`${book.id} · ${book.title} · ${status}`);
  }
} else {
  console.log(
    'Comandos: prestar, devolver, renovar, retrasos y buscar',
  );
}

saveLibrary(FILE, library);