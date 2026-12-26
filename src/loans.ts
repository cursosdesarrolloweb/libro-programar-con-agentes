import { addDays } from './dates.ts';
import { bookQueue, hold, remove } from './reservations.ts';
import type { Library, Loan } from './types.ts';

export const LOAN_DAYS = 21;
export const MAX_LOANS = 3;
export const RENEWAL_DAYS = 14;
export const MAX_RENEWALS = 2;
export const LATE_RENEWAL_DAYS = 7;

export function lendBook(
  library: Library,
  bookId: number,
  memberId: number,
  today: string,
): Loan {
  const open = library.loans.filter((loan) => !loan.returnedOn);
  if (open.some((loan) => loan.bookId === bookId)) {
    throw new Error('El libro ya está prestado');
  }
  const [next] = bookQueue(library, bookId, today);
  if (next && next.memberId !== memberId) {
    throw new Error('El libro está apartado para otra persona');
  }
  const own = open.filter((loan) => loan.memberId === memberId);
  if (own.length >= MAX_LOANS) {
    throw new Error('Ya tiene 3 libros prestados');
  }
  const loan: Loan = {
    id: Math.max(0, ...library.loans.map((item) => item.id)) + 1,
    bookId,
    memberId,
    lentOn: today,
    dueOn: addDays(today, LOAN_DAYS),
    returnedOn: null,
  };
  library.loans.push(loan);
  // Ya lo tiene: deja la cola.
  if (next) remove(library, next);
  return loan;
}

export function returnBook(
  library: Library,
  bookId: number,
  today: string,
): Loan {
  const loan = library.loans.find(
    (item) => item.bookId === bookId && !item.returnedOn,
  );
  if (!loan) throw new Error('El libro no está prestado');
  loan.returnedOn = today;
  const [next] = bookQueue(library, bookId, today);
  if (next) hold(next, today);
  return loan;
}

export function renewLoan(
  library: Library,
  bookId: number,
  today: string,
): Loan {
  const loan = library.loans.find(
    (item) => item.bookId === bookId && !item.returnedOn,
  );
  if (!loan) throw new Error('El libro no está prestado');
  if (bookQueue(library, bookId, today).length > 0) {
    throw new Error('El libro está reservado');
  }
  const renewals = loan.renewals ?? 0;
  if (renewals >= MAX_RENEWALS) {
    throw new Error('Ya se ha renovado 2 veces');
  }
  if (today > addDays(loan.dueOn, LATE_RENEWAL_DAYS)) {
    throw new Error('Lleva más de una semana de retraso');
  }
  const dueOn = addDays(today, RENEWAL_DAYS);
  // Renovar pronto no adelanta la devolución. Si la fecha no
  // cambia, no cuenta como renovación.
  if (dueOn > loan.dueOn) {
    loan.dueOn = dueOn;
    loan.renewals = renewals + 1;
  }
  return loan;
}

export function overdueLoans(
  library: Library,
  today: string,
): Loan[] {
  return library.loans.filter(
    (loan) => !loan.returnedOn && loan.dueOn < today,
  );
}
