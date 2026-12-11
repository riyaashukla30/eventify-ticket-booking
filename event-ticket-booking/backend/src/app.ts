import cors from 'cors';
import express from 'express';
import type { Db } from './db.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { BookingRepository } from './repositories/bookingRepository.js';
import { EventRepository } from './repositories/eventRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { authRoutes } from './routes/authRoutes.js';
import { bookingRoutes } from './routes/bookingRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { AuthService } from './services/authService.js';
import { BookingService } from './services/bookingService.js';
import { EventService } from './services/eventService.js';

export interface AppOptions {
  db: Db;
  jwtSecret: string;
  /** Injected so tests can control "the current time". */
  now?: () => Date;
  admin?: { email: string; password: string };
}

/** Composition root: builds the objects and connects them together. */
export function createApp({ db, jwtSecret, admin, now = () => new Date() }: AppOptions) {
  const authService = new AuthService(new UserRepository(db), jwtSecret);
  if (admin) authService.ensureAdmin(admin);
  const events = new EventRepository(db);
  const bookings = new BookingRepository(db);
  const eventService = new EventService(events, bookings, now);
  const bookingService = new BookingService(db, bookings, events, eventService, now);

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(authService));
  app.use('/api/events', requireAuth(authService), eventRoutes(eventService, bookingService));
  app.use('/api/bookings', requireAuth(authService), bookingRoutes(bookingService));
  app.use(errorHandler);
  return app;
}
