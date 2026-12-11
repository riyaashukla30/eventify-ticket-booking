import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db.js';

export const NOW = new Date('2027-01-01T10:00:00.000Z');
export const ADMIN = { email: 'admin@test.com', password: 'Admin@123' };

/** Builds an app on a fresh database with a clock the test can move. */
export function setup() {
  const clock = { current: NOW };
  const db = createDatabase(':memory:'); // tests only; the real app uses a file
  const app = createApp({ db, jwtSecret: 'test-secret', now: () => clock.current, admin: ADMIN });
  return { app, db, clock, api: request(app) };
}

export type Ctx = ReturnType<typeof setup>;

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function adminToken({ api }: Ctx): Promise<string> {
  const res = await api.post('/api/auth/login').send(ADMIN);
  return res.body.token;
}

export async function userToken({ api }: Ctx, email = 'riya@test.com'): Promise<string> {
  const res = await api.post('/api/auth/register').send({ name: 'Test User', email, password: 'secret123' });
  return res.body.token;
}

export const sampleEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2027-03-15T18:00:00.000Z',
  price: 499,
  seatsAvailable: 100,
  ...overrides,
});

export async function createEvent(ctx: Ctx, overrides: Record<string, unknown> = {}) {
  const res = await ctx.api
    .post('/api/events')
    .set(bearer(await adminToken(ctx)))
    .send(sampleEvent(overrides));
  return res.body;
}
