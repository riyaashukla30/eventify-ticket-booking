import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, Ctx, setup, userToken } from './helpers.js';

describe('GET /api/events/search', () => {
  let ctx: Ctx;
  let user: string;

  beforeEach(async () => {
    ctx = setup();
    user = await userToken(ctx);
    await createEvent(ctx, {
      code: 'ROCK', name: 'Rock Night', venue: 'City Arena', category: 'concert',
      startsAt: '2027-02-10T18:00:00.000Z', price: 500,
    });
    await createEvent(ctx, {
      code: 'TECH', name: 'Tech Summit', venue: 'Expo Centre', category: 'conference',
      startsAt: '2027-03-20T09:00:00.000Z', price: 2000,
    });
    await createEvent(ctx, {
      code: 'OLD', name: 'Old Rock Show', venue: 'City Arena', category: 'concert',
      startsAt: '2026-01-01T18:00:00.000Z', price: 100,
    });
  });

  const codes = async (query: Record<string, string>) => {
    const res = await ctx.api.get('/api/events/search').query(query).set(bearer(user));
    expect(res.status).toBe(200);
    return res.body.map((e: { code: string }) => e.code);
  };

  it.each([
    ['partial name, any case', { name: 'rock' }, ['ROCK']],
    ['partial venue', { venue: 'expo' }, ['TECH']],
    ['category', { category: 'Concert' }, ['ROCK']],
    ['start date', { from: '2027-03-01' }, ['TECH']],
    ['end date, including that whole day', { to: '2027-02-10' }, ['ROCK']],
    ['minimum price', { minPrice: '1000' }, ['TECH']],
    ['maximum price, inclusive', { maxPrice: '500' }, ['ROCK']],
    ['combined filters', { category: 'concert', minPrice: '1000' }, []],
    ['no filters', {}, ['ROCK', 'TECH']],
  ])('filters by %s', async (_label, query, expected) => {
    expect(await codes(query as Record<string, string>)).toEqual(expected);
  });

  it('includes past events only when asked', async () => {
    expect(await codes({ name: 'rock', includePast: 'true' })).toEqual(['OLD', 'ROCK']);
  });

  it('treats % and _ as normal characters, not wildcards', async () => {
    expect(await codes({ name: '%' })).toEqual([]);
    expect(await codes({ name: '_' })).toEqual([]);
  });

  it.each([{ minPrice: 'cheap' }, { maxPrice: '-1' }, { from: 'someday' }])(
    'rejects invalid filter %j',
    async (query) => {
      const res = await ctx.api.get('/api/events/search').query(query).set(bearer(user));
      expect(res.status).toBe(400);
    },
  );
});
