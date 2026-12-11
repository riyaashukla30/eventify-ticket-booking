# 🎟️ Eventify: Event Ticket Booking System

A full-stack app for browsing events and booking tickets. Users register, search events, book and cancel tickets. Admins add, edit and delete events and add seats.

| Part | Technology |
| --- | --- |
| Backend | Node.js, TypeScript, Express, JWT, bcrypt |
| Database | SQLite (a file on disk, via `better-sqlite3`) |
| Frontend | React, Tailwind CSS, Vite, React Router |
| Tests | Vitest, Supertest, React Testing Library |

## Run it locally

Requires **Node.js 22 or newer**.

**1. Backend** (terminal 1)

```bash
cd backend
npm install
npm run seed     # optional: adds demo events
npm run dev      # http://localhost:4000
```

**2. Frontend** (terminal 2)

```bash
cd frontend
npm install
npm run dev      # open http://localhost:5173
```

**Admin login (local only):** `admin@eventify.com` / `Admin@123`. Normal users sign up from the app; nobody can register as admin.

### Settings (environment variables)

| Name | Default | Note |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `DB_PATH` | `tickets.db` | SQLite file |
| `JWT_SECRET` | dev value | required when `NODE_ENV=production` |
| `ADMIN_EMAIL` | `admin@eventify.com` | used when the admin is first created |
| `ADMIN_PASSWORD` | `Admin@123` | required when `NODE_ENV=production` |

### Production build (one server for both)

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm run build && npm start
```

The backend then serves the React app too. On hosts with a temporary file system, point `DB_PATH` at a persistent disk or the data resets on restart.

## API

All routes except register and login need `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Method and path | Who | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | anyone | `{ name, email, password }` |
| `POST /api/auth/login` | anyone | `{ email, password }` |
| `GET /api/events` | user | upcoming events |
| `GET /api/events/search` | user | `name, venue, category, from, to, minPrice, maxPrice, includePast` |
| `POST /api/events` | admin | `{ code, name, venue, category, startsAt, price, seatsAvailable }` |
| `PUT /api/events/:id` | admin | any of the fields above |
| `DELETE /api/events/:id` | admin | delete |
| `POST /api/events/:id/add-seats` | admin | `{ seats }` |
| `POST /api/events/:id/book` | user | `{ tickets }` |
| `GET /api/bookings/me` | user | my bookings |
| `POST /api/bookings/:id/cancel` | owner | cancel before the event starts |

## How the code is organised

```
backend/src
  routes/        HTTP only: read the request, call a service, send the response
  services/      business rules
  repositories/  SQL only
  middleware/    token check, admin check, error handling
  app.ts         creates the objects and connects them
frontend/src
  pages/         one file per screen
  components/    reusable UI pieces
  api.js         every call to the backend
```

## Design decisions

- **Transactions** for booking and cancelling, so seats and booking records never disagree.
- **Total price is stored** on the booking, so later price changes do not rewrite history.
- **Event codes are unique** ignoring letter case, checked in the service and by a database index.
- **Deleting is a soft delete**, so past bookings keep their event details. An upcoming event with confirmed bookings cannot be deleted. The brief does not cover this case, so this is an assumption.
- **The clock is injected**, so tests can check "event already started" without waiting.
- **Search shows upcoming events** unless `includePast=true` (used by the admin page).

## Tests

```bash
cd backend  && npm test            # or: npm run test:coverage
cd frontend && npm test
```

Backend tests use a fresh in-memory SQLite database for speed and isolation; the application itself uses a database file. Results are in [TEST_REPORT.md](TEST_REPORT.md).

## Screenshots

| Login | Register |
| --- | --- |
| ![Login](screenshots/01-login.png) | ![Register](screenshots/02-register.png) |

**Upcoming events**
![Events](screenshots/03-events.png)

| Choose tickets | Filter by category |
| --- | --- |
| ![Book](screenshots/04-book.png) | ![Filter](screenshots/05-filter.png) |

| My bookings | Admin |
| --- | --- |
| ![Bookings](screenshots/06-my-bookings.png) | ![Admin](screenshots/07-admin.png) |

| Duplicate code error | Mobile |
| --- | --- |
| ![Duplicate code](screenshots/08-admin-duplicate-code.png) | <img src="screenshots/09-mobile.png" alt="Mobile" width="260"> |

## My AI Usage

### Tool used
Claude (Claude Sonnet 5.5, by Anthropic), working as a coding agent.

### How I used it
I gave Claude the assessment PDF and asked it to build the whole project, keeping it simple enough to explain and visually attractive. Claude:

- chose the structure and the SQLite, Express, React setup
- wrote the failing tests, then the implementation, and made the commits
- wrote the frontend, the demo data, this README and the test report
- checked the app in a browser script and took the screenshots

Every commit made this way has Claude as co-author. The chat history is in [`prompts/`](prompts/).

### My reflection
TODO - write this yourself: what you reviewed, what you changed, what you learned and where AI helped or got in the way.
