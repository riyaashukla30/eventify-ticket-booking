import { beforeEach, describe, expect, it } from 'vitest';
import { ADMIN, Ctx, setup } from './helpers.js';

const newUser = { name: 'Riya', email: 'riya@test.com', password: 'secret123' };

describe('Auth API', () => {
  let ctx: Ctx;
  beforeEach(() => (ctx = setup()));

  describe('POST /api/auth/register', () => {
    it('creates a normal user and returns a token', async () => {
      const res = await ctx.api.post('/api/auth/register').send(newUser);

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({ name: 'Riya', email: 'riya@test.com', role: 'user' });
      expect(res.body.user).not.toHaveProperty('passwordHash');
    });

    it('ignores an attempt to self-register as admin', async () => {
      const res = await ctx.api.post('/api/auth/register').send({ ...newUser, role: 'admin' });
      expect(res.body.user.role).toBe('user');
    });

    it('never stores the plain password', async () => {
      await ctx.api.post('/api/auth/register').send(newUser);
      const row = ctx.db.prepare('SELECT password_hash FROM users WHERE email = ?').get(newUser.email) as {
        password_hash: string;
      };
      expect(row.password_hash).not.toContain(newUser.password);
    });

    it('rejects an email that is already registered (any letter case)', async () => {
      await ctx.api.post('/api/auth/register').send(newUser);
      const res = await ctx.api.post('/api/auth/register').send({ ...newUser, email: 'RIYA@test.com' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already registered/i);
    });

    it.each([
      [{ name: '' }, /name/i],
      [{ email: 'not-an-email' }, /email/i],
      [{ password: '123' }, /password/i],
    ])('rejects invalid input %j', async (bad, message) => {
      const res = await ctx.api.post('/api/auth/register').send({ ...newUser, ...bad });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(message);
    });

    it('rejects malformed JSON with 400', async () => {
      const res = await ctx.api.post('/api/auth/register').set('Content-Type', 'application/json').send('{bad');
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('returns a token for correct credentials', async () => {
      await ctx.api.post('/api/auth/register').send(newUser);
      const res = await ctx.api.post('/api/auth/login').send(newUser);

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
    });

    it('logs in the seeded admin with the admin role', async () => {
      const res = await ctx.api.post('/api/auth/login').send(ADMIN);
      expect(res.body.user.role).toBe('admin');
    });

    it.each([
      { email: 'riya@test.com', password: 'wrong-password' },
      { email: 'nobody@test.com', password: 'secret123' },
      {},
    ])('rejects bad credentials %j', async (credentials) => {
      await ctx.api.post('/api/auth/register').send(newUser);
      const res = await ctx.api.post('/api/auth/login').send(credentials);

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid email or password');
    });
  });
});
