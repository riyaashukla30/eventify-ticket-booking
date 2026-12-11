import { CATEGORIES } from '../utils.js';

export const EMPTY_FILTERS = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

/** Converts the form values into API query parameters, dropping empty ones. */
export function toQuery(filters) {
  const query = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
  // Date inputs mean "that day in the user's time zone".
  if (query.from) query.from = new Date(`${query.from}T00:00:00`).toISOString();
  if (query.to) query.to = new Date(`${query.to}T23:59:59`).toISOString();
  return query;
}

const INPUTS = [
  ['name', 'Event name', { placeholder: 'Search by name' }],
  ['venue', 'Venue', { placeholder: 'City or hall' }],
  ['from', 'From date', { type: 'date' }],
  ['to', 'To date', { type: 'date' }],
  ['minPrice', 'Min price', { type: 'number', min: 0, placeholder: '₹ 0' }],
  ['maxPrice', 'Max price', { type: 'number', min: 0, placeholder: 'Any' }],
];

export default function FilterBar({ filters, onChange }) {
  const set = (name, value) => onChange({ ...filters, [name]: value });
  const active = Object.values(filters).some(Boolean);

  return (
    <section className="panel mb-8 p-5" aria-label="Search and filter">
      <div className="mb-4 flex flex-wrap gap-2">
        {['', ...CATEGORIES].map((category) => (
          <button
            key={category || 'all'}
            type="button"
            aria-pressed={filters.category === category}
            className={`btn rounded-full py-1.5 capitalize ${filters.category === category ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => set('category', category)}
          >
            {category || 'All'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {INPUTS.map(([name, label, props]) => (
          <label key={name}>
            <span className="label">{label}</span>
            <input className="field" value={filters[name]} onChange={(e) => set(name, e.target.value)} {...props} />
          </label>
        ))}
      </div>
      {active && (
        <button type="button" className="mt-3 cursor-pointer text-sm text-fuchsia-300 hover:underline" onClick={() => onChange(EMPTY_FILTERS)}>
          Clear all filters
        </button>
      )}
    </section>
  );
}
