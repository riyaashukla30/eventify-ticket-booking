import { AppError } from '../errors.js';
import type { Event, EventData, EventRepository } from '../repositories/eventRepository.js';
import { hasStarted } from '../time.js';
import { amount, isoDateTime, recordId, requiredText, wholeNumber } from '../validation.js';
import { parseSearchFilters } from './searchFilters.js';

type Input = Record<string, unknown>;

/** One validation rule per event field, shared by "create" and "update". */
const FIELD_RULES: { [K in keyof EventData]: (value: unknown) => EventData[K] } = {
  code: (v) => requiredText(v, 'Event code').toUpperCase(),
  name: (v) => requiredText(v, 'Name'),
  venue: (v) => requiredText(v, 'Venue'),
  category: (v) => requiredText(v, 'Category').toLowerCase(),
  startsAt: (v) => isoDateTime(v, 'Event date'),
  price: (v) => amount(v, 'Price'),
  seatsAvailable: (v) => wholeNumber(v, 'Seats available', 0),
};

const FIELDS = Object.keys(FIELD_RULES) as (keyof EventData)[];

const validate = (input: Input, fields: (keyof EventData)[]) =>
  Object.fromEntries(fields.map((field) => [field, FIELD_RULES[field](input[field])]));

/** The one thing this service needs to know about bookings. */
export interface BookingLookup {
  hasConfirmedBookings(eventId: number): boolean;
}

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingLookup,
    private readonly now: () => Date,
  ) {}

  create(input: Input): Event {
    const data = validate(input, FIELDS) as unknown as EventData;
    this.assertCodeIsFree(data.code);
    return this.events.create(data);
  }

  listUpcoming(): Event[] {
    return this.events.search({ startsAfter: this.now().toISOString() });
  }

  /** Searches upcoming events; pass includePast=true to search everything. */
  search(query: Input): Event[] {
    const startsAfter = query.includePast === 'true' ? undefined : this.now().toISOString();
    return this.events.search({ ...parseSearchFilters(query), startsAfter });
  }

  update(id: unknown, input: Input): Event {
    const existing = this.get(id);
    const changes = validate(input, FIELDS.filter((field) => input[field] !== undefined));
    const updated = { ...existing, ...changes } as Event;
    this.assertCodeIsFree(updated.code, existing.id);
    return this.events.update(updated);
  }

  addSeats(id: unknown, input: Input): Event {
    const event = this.get(id);
    const seats = wholeNumber(input.seats, 'Seats', 1);
    this.events.changeSeats(event.id, seats);
    return this.get(event.id);
  }

  delete(id: unknown): void {
    const event = this.get(id);
    const now = this.now().toISOString();
    // Do not strand ticket holders of an event that has not happened yet.
    if (!hasStarted(event.startsAt, this.now()) && this.bookings.hasConfirmedBookings(event.id)) {
      throw new AppError(409, 'This event has confirmed bookings, so it cannot be deleted yet');
    }
    this.events.softDelete(event.id, now);
  }

  /** Returns the event or throws 404. */
  get(id: unknown): Event {
    const event = this.events.findById(recordId(id, 'Event'));
    if (!event) throw new AppError(404, 'Event not found');
    return event;
  }

  private assertCodeIsFree(code: string, ownerId?: number): void {
    const match = this.events.findByCode(code);
    if (match && match.id !== ownerId) throw new AppError(409, `Event code ${code} already exists`);
  }
}
