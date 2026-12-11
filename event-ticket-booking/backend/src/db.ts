import Database from 'better-sqlite3';

export type Db = Database.Database;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('user', 'admin'))
  );

  CREATE TABLE IF NOT EXISTS events (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            TEXT NOT NULL,
    name            TEXT NOT NULL,
    venue           TEXT NOT NULL,
    category        TEXT NOT NULL,
    starts_at       TEXT NOT NULL,           -- ISO 8601 in UTC, so text order = time order
    price           REAL NOT NULL CHECK (price >= 0),
    seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
    deleted_at      TEXT                     -- soft delete keeps booking history intact
  );

  -- Codes are unique among live events; the database enforces it as a safety net.
  CREATE UNIQUE INDEX IF NOT EXISTS events_live_code ON events (code) WHERE deleted_at IS NULL;

  CREATE TABLE IF NOT EXISTS bookings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users (id),
    event_id    INTEGER NOT NULL REFERENCES events (id),
    tickets     INTEGER NOT NULL CHECK (tickets >= 1),
    total_price REAL NOT NULL,
    booked_at   TEXT NOT NULL,
    status      TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled'))
  );
`;

/** Opens (or creates) the SQLite database and makes sure the tables exist. */
export function createDatabase(path: string): Db {
  const db = new Database(path);
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}
