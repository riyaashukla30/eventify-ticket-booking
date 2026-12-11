import { AppError } from '../errors.js';
import type { SearchFilters } from '../repositories/eventRepository.js';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined);

function price(value: unknown, label: string): number | undefined {
  const raw = text(value);
  if (raw === undefined) return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) throw new AppError(400, `${label} must be a number, 0 or more`);
  return parsed;
}

/** A bare date such as 2027-02-10 covers the whole day: start for "from", end for "to". */
function boundary(value: unknown, label: string, endOfDay: boolean): string | undefined {
  const raw = text(value);
  if (raw === undefined) return undefined;
  const time = endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z';
  const date = new Date(DATE_ONLY.test(raw) ? raw + time : raw);
  if (Number.isNaN(date.getTime())) throw new AppError(400, `${label} must be a valid date`);
  return date.toISOString();
}

/** Converts raw query-string values into typed, validated filters. */
export function parseSearchFilters(query: Record<string, unknown>): SearchFilters {
  return {
    name: text(query.name),
    venue: text(query.venue),
    category: text(query.category)?.toLowerCase(),
    from: boundary(query.from, 'From date', false),
    to: boundary(query.to, 'To date', true),
    minPrice: price(query.minPrice, 'Minimum price'),
    maxPrice: price(query.maxPrice, 'Maximum price'),
  };
}
