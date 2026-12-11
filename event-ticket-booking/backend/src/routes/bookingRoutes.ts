import { Router } from 'express';
import type { BookingService } from '../services/bookingService.js';

export function bookingRoutes(bookings: BookingService) {
  const router = Router();

  router.get('/me', (_req, res) => {
    res.json(bookings.listForUser(res.locals.user.userId));
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(bookings.cancel(res.locals.user.userId, req.params.id));
  });

  return router;
}
