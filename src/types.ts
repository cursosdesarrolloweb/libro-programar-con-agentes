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

export type Library = {
  books: Book[];
  members: Member[];
  loans: Loan[];
};
