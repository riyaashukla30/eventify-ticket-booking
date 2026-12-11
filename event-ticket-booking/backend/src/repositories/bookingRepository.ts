import type { Db } from '../db.js';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface NewBooking {
  userId: number;
  eventId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
}

export interface Booking extends NewBooking {
  id: number;
}

export interface BookingWithEvent extends Booking {
  event: { code: string; name: string; venue: string; category: string; startsAt: string };
}

const COLUMNS = `
  b.id, b.user_id AS userId, b.event_id AS eventId, b.tickets,
  b.total_price AS totalPrice, b.booked_at AS bookedAt, b.status`;

/** The only place that runs SQL for bookings. */
export class BookingRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Booking | undefined {
    return this.db.prepare(`SELECT ${COLUMNS} FROM bookings b WHERE b.id = ?`).get(id) as Booking | undefined;
  }

  /** Newest first. Joins deleted events too, so history is never lost. */
  findByUser(userId: number): BookingWithEvent[] {
    const rows = this.db
      .prepare(
        `SELECT ${COLUMNS}, e.code, e.name, e.venue, e.category, e.starts_at AS startsAt
         FROM bookings b JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?
         ORDER BY b.id DESC`,
      )
      .all(userId) as (Booking & BookingWithEvent['event'])[];

    return rows.map(({ code, name, venue, category, startsAt, ...booking }) => ({
      ...booking,
      event: { code, name, venue, category, startsAt },
    }));
  }

  hasConfirmedBookings(eventId: number): boolean {
    return !!this.db.prepare(`SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed'`).get(eventId);
  }

  create(booking: NewBooking): Booking {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
         VALUES (@userId, @eventId, @tickets, @totalPrice, @bookedAt, @status)`,
      )
      .run(booking);
    return { id: Number(lastInsertRowid), ...booking };
  }

  markCancelled(id: number): void {
    this.db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(id);
  }
}
