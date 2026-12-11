import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';

describe('loadConfig', () => {
  it('has working defaults for local development', () => {
    expect(loadConfig({})).toMatchObject({ port: 4000, dbPath: 'tickets.db' });
  });

  it('refuses to run in production without real secrets', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });

  it('reads values from the environment', () => {
    const config = loadConfig({ NODE_ENV: 'production', JWT_SECRET: 's', ADMIN_PASSWORD: 'p', PORT: '8080' });
    expect(config).toMatchObject({ port: 8080, jwtSecret: 's', admin: { password: 'p' } });
  });
});
