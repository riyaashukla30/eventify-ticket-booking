import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createDatabase } from './db.js';

const config = loadConfig(process.env);
const app = createApp({ db: createDatabase(config.dbPath), jwtSecret: config.jwtSecret, admin: config.admin });

// In production the same server also serves the built React app.
const frontend = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
if (existsSync(frontend)) {
  app.use(express.static(frontend));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile('index.html', { root: frontend }));
}

app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}`));
