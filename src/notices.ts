import { formatDate } from './dates.ts';
import { overdueLoans } from './loans.ts';
import { bookQueue } from './reservations.ts';
import type { Library, Loan, Member } from './types.ts';

// Un correo por persona, con todos sus libros retrasados.
export function overdueNotices(
  library: Library,
  today: string,
): string[] {
  const byMember = Map.groupBy(
    overdueLoans(library, today),
    (loan) => loan.memberId,
  );
  return [...byMember].map(([memberId, loans]) => {
    const member = library.members.find((m) => m.id === memberId)!;
    return notice(library, member, loans, today);
  });
}

function notice(
  library: Library,
  member: Member,
  loans: Loan[],
  today: string,
): string {
  const one = loans.length === 1;
  const pending = one
    ? 'un libro pendiente de devolver'
    : 'libros pendientes de devolver';
  const books = loans.map((loan) => {
    const book = library.books.find((b) => b.id === loan.bookId)!;
    const due = formatDate(loan.dueOn);
    const line = `- ${book.title} (fecha límite: ${due})`;
    // Se avisa de que hay reservas, sin decir de quién.
    const reserved = bookQueue(library, book.id, today).length > 0;
    return reserved ? `${line}. Está reservado.` : line;
  });
  return [
    `Para: ${member.email}`,
    `Asunto: Tiene ${pending}`,
    '',
    `Hola, ${member.name}:`,
    '',
    `Le recordamos que tiene ${pending}:`,
    '',
    ...books,
    '',
    `Puede ${one ? 'traerlo' : 'traerlos'} de lunes a sábado, ` +
      'de 17:00 a 20:00.',
    '',
    'Gracias,',
    'La biblioteca',
  ].join('\n');
}
