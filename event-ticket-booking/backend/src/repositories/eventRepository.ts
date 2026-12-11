import type { Db } from '../db.js';

export interface EventData {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface Event extends EventData {
  id: number;
}

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
  startsAfter?: string;
}

/** Each filter maps to one SQL condition; adding a filter means adding one line. */
const CONDITIONS: Record<keyof SearchFilters, string> = {
  name: `name LIKE @name ESCAPE '\\'`,
  venue: `venue LIKE @venue ESCAPE '\\'`,
  category: 'category = @category',
  from: 'starts_at >= @from',
  to: 'starts_at <= @to',
  minPrice: 'price >= @minPrice',
  maxPrice: 'price <= @maxPrice',
  startsAfter: 'starts_at > @startsAfter',
};

/** "Contains" pattern in which the user's own % and _ are treated literally. */
const contains = (value: string) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

const SELECT = `
  SELECT id, code, name, venue, category, starts_at AS startsAt, price,
         seats_available AS seatsAvailable
  FROM events
  WHERE deleted_at IS NULL`;

/** The only place that runs SQL for events. */
export class EventRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Event | undefined {
    return this.db.prepare(`${SELECT} AND id = ?`).get(id) as Event | undefined;
  }

  findByCode(code: string): Event | undefined {
    return this.db.prepare(`${SELECT} AND code = ?`).get(code) as Event | undefined;
  }

  /** Returns events matching every given filter, soonest first. */
  search(filters: SearchFilters): Event[] {
    const active = Object.entries(filters).filter(([, value]) => value !== undefined);
    const where = active.map(([key]) => ` AND ${CONDITIONS[key as keyof SearchFilters]}`).join('');
    // Values are always passed as parameters, never glued into the SQL (no SQL injection).
    const params = Object.fromEntries(
      active.map(([key, value]) => [key, key === 'name' || key === 'venue' ? contains(value as string) : value]),
    );
    return this.db.prepare(`${SELECT}${where} ORDER BY starts_at`).all(params) as Event[];
  }

  create(data: EventData): Event {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price, seats_available)
         VALUES (@code, @name, @venue, @category, @startsAt, @price, @seatsAvailable)`,
      )
      .run(data);
    return { id: Number(lastInsertRowid), ...data };
  }

  update(event: Event): Event {
    this.db
      .prepare(
        `UPDATE events SET code = @code, name = @name, venue = @venue, category = @category,
           starts_at = @startsAt, price = @price, seats_available = @seatsAvailable
         WHERE id = @id`,
      )
      .run(event);
    return event;
  }

  /** Adds (positive) or removes (negative) seats. */
  changeSeats(id: number, delta: number): void {
    this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(delta, id);
  }

  softDelete(id: number, deletedAt: string): void {
    this.db.prepare('UPDATE events SET deleted_at = ? WHERE id = ?').run(deletedAt, id);
  }
}
