/** All settings come from environment variables, with safe defaults for local use only. */
export function loadConfig(env: NodeJS.ProcessEnv) {
  const secret = (name: string, devDefault: string) => {
    const value = env[name];
    if (value) return value;
    if (env.NODE_ENV === 'production') throw new Error(`${name} must be set in production`);
    return devDefault;
  };

  return {
    port: Number(env.PORT) || 4000,
    dbPath: env.DB_PATH || 'tickets.db',
    jwtSecret: secret('JWT_SECRET', 'local-development-secret'),
    admin: {
      email: env.ADMIN_EMAIL || 'admin@eventify.com',
      password: secret('ADMIN_PASSWORD', 'Admin@123'),
    },
  };
}
