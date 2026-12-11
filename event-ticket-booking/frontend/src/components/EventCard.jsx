import { categoryStyle, dateTime, hasStarted, money } from '../utils.js';

function availability(seats) {
  if (seats === 0) return { text: 'Sold out', color: 'text-rose-300' };
  if (seats <= 10) return { text: `Only ${seats} left!`, color: 'text-amber-300' };
  return { text: `${seats} seats left`, color: 'text-emerald-300' };
}

/** An event drawn like a ticket: coloured header, tear line, then price and button. */
export default function EventCard({ event, now, onBook }) {
  const { icon, gradient } = categoryStyle(event.category);
  const started = hasStarted(event.startsAt, now);
  const soldOut = event.seatsAvailable === 0;
  const seats = availability(event.seatsAvailable);
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book';

  return (
    <article className="panel flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-fuchsia-500/20">
      <div className={`relative h-32 bg-gradient-to-br ${gradient} p-4`}>
        <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-bold tracking-wide uppercase">{event.category}</span>
        <span className="absolute right-4 bottom-2 text-6xl drop-shadow-lg" aria-hidden="true">{icon}</span>
      </div>

      <div className="flex-1 p-5">
        <h3 className="font-display text-xl font-extrabold">{event.name}</h3>
        <p className="mt-2 text-sm text-slate-300">📍 {event.venue}</p>
        <p className="mt-1 text-sm text-slate-300">🗓️ {dateTime(event.startsAt)}</p>
        <p className={`mt-3 text-sm font-bold ${seats.color}`}>{seats.text}</p>
      </div>

      {/* Tear line with two notches cut out of the card edges */}
      <div className="relative border-t-2 border-dashed border-white/15">
        <span className="absolute -top-3 -left-3 size-6 rounded-full bg-ink" />
        <span className="absolute -top-3 -right-3 size-6 rounded-full bg-ink" />
      </div>

      <div className="flex items-center justify-between p-5">
        <div>
          <p className="font-display text-2xl font-extrabold">{money(event.price)}</p>
          <p className="text-xs text-slate-500">{event.code}</p>
        </div>
        <button type="button" className="btn btn-primary min-w-28" disabled={started || soldOut} onClick={() => onBook(event)}>
          {label}
        </button>
      </div>
    </article>
  );
}
