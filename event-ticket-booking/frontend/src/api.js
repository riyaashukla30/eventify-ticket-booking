const TOKEN_KEY = 'eventify.session';

export const session = {
  load: () => JSON.parse(localStorage.getItem(TOKEN_KEY) ?? 'null'),
  save: (value) => localStorage.setItem(TOKEN_KEY, JSON.stringify(value)),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** One function for every API call: adds the token and turns errors into exceptions. */
async function request(path, { method = 'GET', body } = {}) {
  const token = session.load()?.token;
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));

  // An expired token sends the user back to the login page.
  if (response.status === 401 && token) {
    session.clear();
    window.location.assign('/login');
  }
  if (!response.ok) throw new Error(data.error ?? 'Cannot reach the server');
  return data;
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  events: () => request('/events'),
  searchEvents: (filters) => request(`/events/search?${new URLSearchParams(filters)}`),
  createEvent: (body) => request('/events', { method: 'POST', body }),
  updateEvent: (id, body) => request(`/events/${id}`, { method: 'PUT', body }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats) => request(`/events/${id}/add-seats`, { method: 'POST', body: { seats } }),
  book: (id, tickets) => request(`/events/${id}/book`, { method: 'POST', body: { tickets } }),
  myBookings: () => request('/bookings/me'),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),
};
