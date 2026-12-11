import { beforeEach, describe, expect, it } from 'vitest';
import { adminToken, bearer, createEvent, Ctx, sampleEvent, setup, userToken } from './helpers.js';

describe('Events API', () => {
  let ctx: Ctx;
  let admin: string;
  let user: string;

  beforeEach(async () => {
    ctx = setup();
    admin = await adminToken(ctx);
    user = await userToken(ctx);
  });

  const add = (body: object, token = admin) => ctx.api.post('/api/events').set(bearer(token)).send(body);

  describe('security', () => {
    it.each([
      ['get', '/api/events'],
      ['get', '/api/events/search'],
      ['post', '/api/events'],
      ['put', '/api/events/1'],
      ['delete', '/api/events/1'],
    ] as const)('%s %s needs a token', async (method, url) => {
      const res = await ctx.api[method](url);
      expect(res.status).toBe(401);
    });

    it('rejects a forged token', async () => {
      const res = await ctx.api.get('/api/events').set(bearer('not-a-real-token'));
      expect(res.status).toBe(401);
    });

    it.each([
      ['post', '/api/events'],
      ['put', '/api/events/1'],
      ['delete', '/api/events/1'],
    ] as const)('%s %s is admin only', async (method, url) => {
      const res = await ctx.api[method](url).set(bearer(user)).send(sampleEvent());
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/events', () => {
    it('creates an event with a unique id and all its fields', async () => {
      const res = await add(sampleEvent());

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ id: expect.any(Number), ...sampleEvent() });
    });

    it('rejects a duplicate event code, ignoring letter case', async () => {
      await add(sampleEvent());
      const res = await add(sampleEvent({ code: 'rock-01', name: 'Another' }));

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('Event code ROCK-01 already exists');
    });

    it.each([
      [{ code: '' }, /code/i],
      [{ name: '  ' }, /name/i],
      [{ venue: undefined }, /venue/i],
      [{ category: '' }, /category/i],
      [{ startsAt: 'tomorrow' }, /date/i],
      [{ price: -1 }, /price/i],
      [{ price: '100' }, /price/i],
      [{ seatsAvailable: 2.5 }, /seats/i],
      [{ seatsAvailable: -1 }, /seats/i],
    ])('rejects invalid input %j', async (bad, message) => {
      const res = await add(sampleEvent(bad));
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(message);
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events, soonest first', async () => {
      await createEvent(ctx, { code: 'LATE', startsAt: '2027-06-01T10:00:00.000Z' });
      await createEvent(ctx, { code: 'SOON', startsAt: '2027-02-01T10:00:00.000Z' });
      await createEvent(ctx, { code: 'PAST', startsAt: '2026-01-01T10:00:00.000Z' });

      const res = await ctx.api.get('/api/events').set(bearer(user));

      expect(res.status).toBe(200);
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATE']);
    });
  });

  describe('PUT /api/events/:id', () => {
    const update = (id: number | string, body: object) =>
      ctx.api.put(`/api/events/${id}`).set(bearer(admin)).send(body);

    it('updates only the fields that are sent', async () => {
      const event = await createEvent(ctx);
      const res = await update(event.id, { price: 799, venue: 'New Hall' });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ...event, price: 799, venue: 'New Hall' });
    });

    it('allows an event to keep its own code', async () => {
      const event = await createEvent(ctx);
      const res = await update(event.id, { code: event.code });
      expect(res.status).toBe(200);
    });

    it('rejects a code used by another event', async () => {
      await createEvent(ctx, { code: 'TAKEN' });
      const event = await createEvent(ctx, { code: 'MINE' });

      const res = await update(event.id, { code: 'taken' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already exists/);
    });

    it('validates the new values', async () => {
      const event = await createEvent(ctx);
      const res = await update(event.id, { price: -5 });
      expect(res.status).toBe(400);
    });

    it.each([999, 'abc'])('returns 404 for unknown id %s', async (id) => {
      const res = await update(id, { price: 1 });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    const remove = (id: number) => ctx.api.delete(`/api/events/${id}`).set(bearer(admin));

    it('removes the event from the list and frees its code', async () => {
      const event = await createEvent(ctx);

      expect((await remove(event.id)).status).toBe(204);

      const list = await ctx.api.get('/api/events').set(bearer(user));
      expect(list.body).toEqual([]);
      expect((await add(sampleEvent())).status).toBe(201);
    });

    it('returns 404 when the event is already gone', async () => {
      const event = await createEvent(ctx);
      await remove(event.id);
      expect((await remove(event.id)).status).toBe(404);
    });
  });
});
