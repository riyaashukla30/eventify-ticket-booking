import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import type { BookingService } from '../services/bookingService.js';
import type { EventService } from '../services/eventService.js';

export function eventRoutes(events: EventService, bookings: BookingService) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  router.get('/search', (req, res) => {
    res.json(events.search(req.query));
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(req.body ?? {}));
  });

  router.post('/:id/book', (req, res) => {
    res.status(201).json(bookings.book(res.locals.user.userId, req.params.id, req.body ?? {}));
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    res.json(events.addSeats(req.params.id, req.body ?? {}));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(req.params.id, req.body ?? {}));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(req.params.id);
    res.status(204).end();
  });

  return router;
}
