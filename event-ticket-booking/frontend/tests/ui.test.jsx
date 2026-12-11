import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BookModal from '../src/components/BookModal.jsx';
import EventCard from '../src/components/EventCard.jsx';
import { canCancel } from '../src/utils.js';

afterEach(cleanup);

const NOW = new Date('2027-01-01T10:00:00Z');
const event = {
  id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'City Arena', category: 'concert',
  startsAt: '2027-03-15T18:00:00Z', price: 500, seatsAvailable: 5,
};

const bookButton = (overrides) => {
  render(<EventCard event={{ ...event, ...overrides }} now={NOW} onBook={() => {}} />);
  return screen.getByRole('button');
};

describe('EventCard book button', () => {
  it('is enabled for an upcoming event with seats', () => {
    expect(bookButton().disabled).toBe(false);
  });

  it('is disabled when sold out', () => {
    const button = bookButton({ seatsAvailable: 0 });
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('Sold out');
  });

  it('is disabled once the event has started', () => {
    const button = bookButton({ startsAt: '2026-12-01T10:00:00Z' });
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('Started');
  });
});

describe('BookModal', () => {
  it('lets the user choose tickets, within the seats available', async () => {
    const onConfirm = vi.fn().mockResolvedValue();
    render(<BookModal event={{ ...event, seatsAvailable: 2 }} onConfirm={onConfirm} onClose={() => {}} />);
    const more = screen.getByRole('button', { name: 'More tickets' });

    await userEvent.click(more);
    expect(more.disabled).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });
});

describe('canCancel', () => {
  const booking = { status: 'confirmed', event };

  it('allows only confirmed bookings before the event starts', () => {
    expect(canCancel(booking, NOW)).toBe(true);
    expect(canCancel({ ...booking, status: 'cancelled' }, NOW)).toBe(false);
    expect(canCancel(booking, new Date('2027-04-01T00:00:00Z'))).toBe(false);
  });
});
