export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'workshop'];

const STYLES = {
  concert: { icon: '🎸', gradient: 'from-fuchsia-600 to-purple-700' },
  conference: { icon: '💡', gradient: 'from-sky-500 to-indigo-700' },
  sports: { icon: '🏏', gradient: 'from-emerald-500 to-teal-700' },
  theatre: { icon: '🎭', gradient: 'from-rose-500 to-red-700' },
  comedy: { icon: '🎤', gradient: 'from-amber-400 to-orange-600' },
  workshop: { icon: '🛠️', gradient: 'from-cyan-500 to-blue-700' },
};

export const categoryStyle = (category) => STYLES[category] ?? { icon: '🎟️', gradient: 'from-slate-500 to-slate-700' };

export const money = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(value);

export const dateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const hasStarted = (startsAt, now = new Date()) => new Date(startsAt) <= now;

export const canCancel = (booking, now = new Date()) =>
  booking.status === 'confirmed' && !hasStarted(booking.event.startsAt, now);
