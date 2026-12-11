import { AppError } from './errors.js';

/** Small reusable checks. Each one returns a clean value or throws a clear 400 error. */
export function requiredText(value: unknown, label: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new AppError(400, `${label} is required`);
  return value.trim();
}

export function wholeNumber(value: unknown, label: string, min: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min) {
    throw new AppError(400, `${label} must be a whole number of at least ${min}`);
  }
  return value;
}

export function amount(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new AppError(400, `${label} must be a number, 0 or more`);
  }
  return value;
}

export function isoDateTime(value: unknown, label: string): string {
  const looksIso = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value);
  const date = new Date(looksIso ? (value as string) : NaN);
  if (Number.isNaN(date.getTime())) throw new AppError(400, `${label} must be a valid date and time`);
  return date.toISOString();
}

/** Route ids must be positive integers; anything else cannot match a record. */
export function recordId(value: unknown, label: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, `${label} not found`);
  return id;
}
