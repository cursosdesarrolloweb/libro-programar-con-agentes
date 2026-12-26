import { addDays } from './dates.ts';
import type { Library, Reservation } from './types.ts';

export const HOLD_DAYS = 3;

// La cola de un libro, en orden de llegada. Antes quita a quien
// ha dejado pasar su plazo y le da el turno a la siguiente.
export function bookQueue(
  library: Library,
  bookId: number,
  today: string,
): Reservation[] {
  const queue = (library.reservations ?? []).filter(
    (item) => item.bookId === bookId,
  );
  while (queue[0]?.heldUntil && queue[0].heldUntil < today) {
    const expired = queue.shift()!;
    remove(library, expired);
    // El plazo siguiente empieza al acabar el anterior, aunque
    // nadie haya usado el programa esos días.
    if (queue[0]) hold(queue[0], expired.heldUntil!);
  }
  return queue;
}

// Aparta el libro durante los 3 días siguientes a `from`.
export function hold(reservation: Reservation, from: string) {
  reservation.heldUntil = addDays(from, HOLD_DAYS);
}

export function remove(library: Library, reservation: Reservation) {
  library.reservations = library.reservations?.filter(
    (item) => item !== reservation,
  );
}

export function reserveBook(
  library: Library,
  bookId: number,
  memberId: number,
  today: string,
): Reservation {
  const queue = bookQueue(library, bookId, today);
  const loan = library.loans.find(
    (item) => item.bookId === bookId && !item.returnedOn,
  );
  // Sin préstamo, solo se puede reservar si está apartado.
  if (!loan && !queue[0]) {
    throw new Error('El libro no está prestado');
  }
  if (loan?.memberId === memberId) {
    throw new Error('Ya tiene ese libro prestado');
  }
  if (queue.some((item) => item.memberId === memberId)) {
    throw new Error('Ya ha reservado ese libro');
  }
  const reservation = { bookId, memberId, reservedOn: today };
  (library.reservations ??= []).push(reservation);
  return reservation;
}

export function cancelReservation(
  library: Library,
  bookId: number,
  memberId: number,
  today: string,
) {
  const queue = bookQueue(library, bookId, today);
  const reservation = queue.find((item) => item.memberId === memberId);
  if (!reservation) throw new Error('No ha reservado ese libro');
  remove(library, reservation);
  // Si lo tenía apartado, la siguiente tiene 3 días desde hoy.
  if (reservation.heldUntil && queue[1]) hold(queue[1], today);
}
