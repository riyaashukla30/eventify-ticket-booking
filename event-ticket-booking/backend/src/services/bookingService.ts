import type { Db } from '../db.js';
import { AppError } from '../errors.js';
import type { Booking, BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';
import { hasStarted } from '../time.js';
import { recordId, wholeNumber } from '../validation.js';
import type { EventService } from './eventService.js';

export class BookingService {
  constructor(
    private readonly db: Db,
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly eventService: EventService,
    private readonly now: () => Date,
  ) {}

  book(userId: number, eventId: unknown, input: Record<string, unknown>): Booking {
    const tickets = wholeNumber(input.tickets, 'Tickets', 1);

    // A transaction: the seat update and the booking record both happen, or neither does.
    return this.db.transaction(() => {
      const event = this.eventService.get(eventId);
      if (hasStarted(event.startsAt, this.now())) {
        throw new AppError(409, 'This event has already started, so it cannot be booked');
      }
      if (tickets > event.seatsAvailable) {
        throw new AppError(409, `Only ${event.seatsAvailable} seats are available`);
      }

      this.events.changeSeats(event.id, -tickets);
      return this.bookings.create({
        userId,
        eventId: event.id,
        tickets,
        // Work in paise (whole numbers) to avoid decimal rounding errors.
        totalPrice: (Math.round(event.price * 100) * tickets) / 100,
        bookedAt: this.now().toISOString(),
        status: 'confirmed',
      });
    })();
  }

  listForUser(userId: number) {
    return this.bookings.findByUser(userId);
  }

  cancel(userId: number, bookingId: unknown): Booking {
    return this.db.transaction(() => {
      const booking = this.bookings.findById(recordId(bookingId, 'Booking'));
      if (!booking) throw new AppError(404, 'Booking not found');
      if (booking.userId !== userId) throw new AppError(403, 'You can cancel only your own bookings');
      if (booking.status === 'cancelled') throw new AppError(409, 'This booking is already cancelled');

      // Deleted events can only be past ones here, or ones with no confirmed bookings.
      const event = this.events.findById(booking.eventId);
      if (!event || hasStarted(event.startsAt, this.now())) {
        throw new AppError(409, 'The event has already started, so this booking cannot be cancelled');
      }

      this.bookings.markCancelled(booking.id);
      this.events.changeSeats(booking.eventId, booking.tickets);
      return { ...booking, status: 'cancelled' as const };
    })();
  }
}
