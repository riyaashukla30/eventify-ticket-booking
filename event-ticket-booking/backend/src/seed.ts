/** Fills the database with demo events. Run with: npm run seed */
import { loadConfig } from './config.js';
import { createDatabase } from './db.js';
import { EventRepository, type EventData } from './repositories/eventRepository.js';

const inDays = (days: number, hour: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const demo: [string, string, string, string, number, number, number, number][] = [
  // code, name, venue, category, days from now, hour, price, seats
  ['MUS-101', 'Sunburn Arena Night', 'Phoenix Grounds, Pune', 'concert', 12, 19, 1499, 250],
  ['TEC-201', 'DevSummit India', 'BIEC, Bengaluru', 'conference', 25, 9, 2499, 400],
  ['SPT-301', 'City Cricket Final', 'Green Park, Kanpur', 'sports', 8, 14, 799, 1200],
  ['THE-401', 'Andha Yug: A Play', 'Bharat Bhavan, Bhopal', 'theatre', 18, 18, 350, 8],
  ['MUS-102', 'Indie Unplugged', 'Hauz Khas Social, Delhi', 'concert', 30, 20, 599, 0],
  ['COM-501', 'Stand-up Saturday', 'The Habitat, Mumbai', 'comedy', 5, 20, 499, 60],
];

const events = new EventRepository(createDatabase(loadConfig(process.env).dbPath));
let added = 0;
for (const [code, name, venue, category, days, hour, price, seatsAvailable] of demo) {
  if (events.findByCode(code)) continue;
  const event: EventData = { code, name, venue, category, startsAt: inDays(days, hour), price, seatsAvailable };
  events.create(event);
  added++;
}
console.log(`Added ${added} demo events.`);
