import { bookStatus, searchBooks } from './books.ts';
import { formatDate } from './dates.ts';
import {
  lendBook,
  overdueLoans,
  renewLoan,
  returnBook,
} from './loans.ts';
import { overdueNotices } from './notices.ts';
import {
  bookQueue,
  cancelReservation,
  reserveBook,
} from './reservations.ts';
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
  const [next] = bookQueue(library, first, today);
  if (next?.heldUntil) {
    const member = library.members.find((m) => m.id === next.memberId);
    console.log(
      `Apartado para ${member?.name} (${member?.email}) ` +
        `hasta el ${formatDate(next.heldUntil)}`,
    );
  }
} else if (command === 'renovar') {
  const loan = renewLoan(library, first, today);
  console.log(`Renovado hasta el ${loan.dueOn}`);
} else if (command === 'reservar') {
  reserveBook(library, first, second, today);
  console.log('Reservado');
} else if (command === 'cancelar') {
  cancelReservation(library, first, second, today);
  console.log('Reserva cancelada');
} else if (command === 'retrasos') {
  for (const loan of overdueLoans(library, today)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const member = library.members.find(
      (m) => m.id === loan.memberId,
    );
    console.log(`${book?.title}: ${member?.email}, ${loan.dueOn}`);
  }
} else if (command === 'avisos') {
  const notices = overdueNotices(library, today);
  console.log(
    notices.join('\n\n---\n\n') || 'No hay avisos que enviar',
  );
} else if (command === 'personas') {
  for (const member of library.members) {
    console.log(`${member.name}: ${member.email}`);
  }
} else if (command === 'buscar') {
  const books = searchBooks(library, ids.join(' '));
  if (books.length === 0) {
    console.log('No hay ningún libro con ese título');
  }
  for (const book of books) {
    const status = bookStatus(library, book.id, today);
    console.log(`${book.id} · ${book.title} · ${status}`);
  }
} else {
  console.log(
    'Comandos: prestar, devolver, renovar, reservar, cancelar, ' +
      'retrasos, avisos, personas y buscar',
  );
}

saveLibrary(FILE, library);