import { useState } from 'react';
import { CATEGORIES } from '../utils.js';
import Message from './Message.jsx';

/** <input type="datetime-local"> needs local time without a time zone. */
const toLocalInput = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

/** Used for both "add" and "edit". Seats are set only when adding; later use "Add seats". */
export default function EventForm({ event, onSave }) {
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? CATEGORIES[0],
    startsAt: toLocalInput(event?.startsAt),
    price: event?.price ?? '',
    seatsAvailable: '',
  });
  const [error, setError] = useState('');

  const bind = (name) => ({
    className: 'field',
    required: true,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const { seatsAvailable, startsAt, price, ...rest } = form;
    try {
      await onSave({
        ...rest,
        startsAt: new Date(startsAt).toISOString(),
        price: Number(price),
        ...(!event && { seatsAvailable: Number(seatsAvailable) }),
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const categories = CATEGORIES.includes(form.category) ? CATEGORIES : [...CATEGORIES, form.category];

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-3">
      <div className="col-span-2"><Message>{error}</Message></div>
      <label><span className="label">Event code</span><input {...bind('code')} placeholder="MUS-103" /></label>
      <label>
        <span className="label">Category</span>
        <select {...bind('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <label className="col-span-2"><span className="label">Name</span><input {...bind('name')} /></label>
      <label className="col-span-2"><span className="label">Venue</span><input {...bind('venue')} /></label>
      <label className="col-span-2"><span className="label">Date and time</span><input type="datetime-local" {...bind('startsAt')} /></label>
      <label className={event ? 'col-span-2' : ''}><span className="label">Ticket price (₹)</span><input type="number" min="0" step="0.01" {...bind('price')} /></label>
      {!event && <label><span className="label">Seats</span><input type="number" min="0" step="1" {...bind('seatsAvailable')} /></label>}
      <button className="btn btn-primary col-span-2 mt-2">{event ? 'Save changes' : 'Add event'}</button>
    </form>
  );
}
