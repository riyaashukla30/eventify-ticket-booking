import { beforeEach, describe, expect, it } from 'vitest';
import { adminToken, bearer, createEvent, Ctx, NOW, setup, userToken } from './helpers.js';

const AFTER_EVENT = new Date('2027-04-01T00:00:00.000Z');

describe('Bookings API', () => {
  let ctx: Ctx;
  let user: string;
  let admin: string;
  let event: { id: number; startsAt: string };

  beforeEach(async () => {
    ctx = setup();
    user = await userToken(ctx);
    admin = await adminToken(ctx);
    event = await createEvent(ctx, { seatsAvailable: 10, price: 499.99 });
  });

  const book = (tickets: unknown, token = user, id: number | string = event.id) =>
    ctx.api.post(`/api/events/${id}/book`).set(bearer(token)).send({ tickets });

  const seats = async () => {
    const res = await ctx.api.get('/api/events/search?includePast=true').set(bearer(user));
    return res.body[0].seatsAvailable;
  };

  const myBookings = async (token = user) =>
    (await ctx.api.get('/api/bookings/me').set(bearer(token))).body;

  const cancel = (bookingId: number | string, token = user) =>
    ctx.api.post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

  describe('POST /api/events/:id/book', () => {
    it('stores a complete booking record and reduces seats', async () => {
      const res = await book(3);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        eventId: event.id,
        userId: expect.any(Number),
        tickets: 3,
        totalPrice: 1499.97,
        status: 'confirmed',
        bookedAt: NOW.toISOString(),
      });
      expect(await seats()).toBe(7);
    });

    it('allows booking exactly the remaining seats, then is sold out', async () => {
      expect((await book(10)).status).toBe(201);
      expect(await seats()).toBe(0);
      expect((await book(1)).status).toBe(409);
    });

    it.each([0, -2, 1.5, '2', null, undefined])('rejects ticket count %j without changing seats', async (bad) => {
      const res = await book(bad);

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Tickets must be a whole number of at least 1');
      expect(await seats()).toBe(10);
    });

    it('rejects more tickets than available without changing seats', async () => {
      const res = await book(11);

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('Only 10 seats are available');
      expect(await seats()).toBe(10);
      expect(await myBookings()).toEqual([]);
    });

    it.each([new Date('2027-03-15T18:00:00.000Z'), AFTER_EVENT])(
      'rejects an event that has started (now = %s)',
      async (time) => {
        ctx.clock.current = time;
        const res = await book(1);

        expect(res.status).toBe(409);
        expect(res.body.error).toMatch(/already started/);
        expect(await seats()).toBe(10);
      },
    );

    it('returns 404 for an unknown event', async () => {
      expect((await book(1, user, 999)).status).toBe(404);
    });

    it('needs a token', async () => {
      expect((await ctx.api.post(`/api/events/${event.id}/book`)).status).toBe(401);
    });

    it('keeps the old total when the ticket price changes later', async () => {
      await book(2);
      await ctx.api.put(`/api/events/${event.id}`).set(bearer(admin)).send({ price: 999 });

      expect((await myBookings())[0].totalPrice).toBe(999.98);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    const addSeats = (value: unknown, token = admin, id: number = event.id) =>
      ctx.api.post(`/api/events/${id}/add-seats`).set(bearer(token)).send({ seats: value });

    it('increases the available seats', async () => {
      const res = await addSeats(50);

      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(60);
    });

    it.each([0, -5, 2.5, '50'])('rejects %j', async (bad) => {
      expect((await addSeats(bad)).status).toBe(400);
      expect(await seats()).toBe(10);
    });

    it('is admin only', async () => {
      expect((await addSeats(5, user)).status).toBe(403);
    });

    it('returns 404 for an unknown event', async () => {
      expect((await addSeats(5, admin, 999)).status).toBe(404);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('shows only my bookings, with event details', async () => {
      await book(2);
      await book(1, await userToken(ctx, 'other@test.com'));

      const mine = await myBookings();

      expect(mine).toHaveLength(1);
      expect(mine[0]).toMatchObject({
        tickets: 2,
        event: { name: 'Rock Night', venue: 'City Arena', startsAt: event.startsAt },
      });
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('marks the booking cancelled and returns its seats', async () => {
      const { body } = await book(4);
      const res = await cancel(body.id);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('cancelled');
      expect(await seats()).toBe(10);
    });

    it('cannot be done twice', async () => {
      const { body } = await book(4);
      await cancel(body.id);
      const res = await cancel(body.id);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already cancelled/);
      expect(await seats()).toBe(10);
    });

    it('is allowed only for the user who booked (not even the admin)', async () => {
      const { body } = await book(1);

      for (const token of [await userToken(ctx, 'other@test.com'), admin]) {
        expect((await cancel(body.id, token)).status).toBe(403);
      }
      expect(await seats()).toBe(9);
    });

    it('is not allowed once the event has started', async () => {
      const { body } = await book(1);
      ctx.clock.current = AFTER_EVENT;

      const res = await cancel(body.id);

      expect(res.status).toBe(409);
      expect(await seats()).toBe(9);
    });

    it.each([999, 'abc'])('returns 404 for unknown booking %s', async (id) => {
      expect((await cancel(id)).status).toBe(404);
    });
  });

  describe('deleting an event that has bookings', () => {
    const remove = () => ctx.api.delete(`/api/events/${event.id}`).set(bearer(admin));

    it('is blocked while an upcoming event has confirmed bookings', async () => {
      await book(2);
      const res = await remove();

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/confirmed bookings/);
    });

    it('works after the bookings are cancelled, and keeps the history', async () => {
      const { body } = await book(2);
      await cancel(body.id);

      expect((await remove()).status).toBe(204);
      expect((await myBookings())[0].event.name).toBe('Rock Night');
    });

    it('works for a finished event', async () => {
      await book(2);
      ctx.clock.current = AFTER_EVENT;
      expect((await remove()).status).toBe(204);
    });
  });
});
