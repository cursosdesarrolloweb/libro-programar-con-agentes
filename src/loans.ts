import { addDays } from './dates.ts';
import type { Library, Loan } from './types.ts';

export const LOAN_DAYS = 21;
export const MAX_LOANS = 3;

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
  const own = open.filter((loan) => loan.memberId === memberId);
  if (own.length >= MAX_LOANS) {
    throw new Error('Ya tiene 3 libros prestados');
  }
  const loan: Loan = {
    id: library.loans.length + 1,
    bookId,
    memberId,
    lentOn: today,
    dueOn: addDays(today, LOAN_DAYS),
    returnedOn: null,
  };
  library.loans.push(loan);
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
