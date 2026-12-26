export type Book = { id: number; title: string };

export type Member = {
  id: number;
  name: string;
  email: string;
};

export type Loan = {
  id: number;
  bookId: number;
  memberId: number;
  lentOn: string;
  dueOn: string;
  returnedOn: string | null;
  renewals?: number;
};

export type Reservation = {
  bookId: number;
  memberId: number;
  reservedOn: string;
  // Solo lo tiene quien puede recoger el libro ya devuelto.
  heldUntil?: string;
};

export type Library = {
  books: Book[];
  members: Member[];
  loans: Loan[];
  reservations?: Reservation[];
};
