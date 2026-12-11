# Test report

Generated on 11 December 2026 with `npm run test:coverage` (backend) and `npm test` (frontend).

## Backend

```

 RUN  v5.1.2 backend
      Coverage enabled with v8

 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > stores a complete booking record and reduces seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > allows booking exactly the remaining seats, then is sold out
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects ticket count 0 without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects ticket count -2 without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects ticket count 1.5 without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects ticket count "2" without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects ticket count null without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects ticket count undefined without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects more tickets than available without changing seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects an event that has started (now = Mon Mar 15 2027 23:30:00 GMT+0530 (India Standard Time))
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects an event that has started (now = Thu Apr 01 2027 05:30:00 GMT+0530 (India Standard Time))
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > returns 404 for an unknown event
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > needs a token
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > keeps the old total when the ticket price changes later
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > increases the available seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects 0
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects -5
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects 2.5
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects "50"
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > is admin only
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > returns 404 for an unknown event
 ✓ tests/bookings.test.ts > Bookings API > GET /api/bookings/me > shows only my bookings, with event details
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its seats
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > cannot be done twice
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > is allowed only for the user who booked (not even the admin)
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > is not allowed once the event has started
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > returns 404 for unknown booking 999
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > returns 404 for unknown booking abc
 ✓ tests/bookings.test.ts > Bookings API > deleting an event that has bookings > is blocked while an upcoming event has confirmed bookings
 ✓ tests/bookings.test.ts > Bookings API > deleting an event that has bookings > works after the bookings are cancelled, and keeps the history
 ✓ tests/bookings.test.ts > Bookings API > deleting an event that has bookings > works for a finished event
 ✓ tests/events.test.ts > Events API > security > get /api/events needs a token
 ✓ tests/events.test.ts > Events API > security > get /api/events/search needs a token
 ✓ tests/events.test.ts > Events API > security > post /api/events needs a token
 ✓ tests/events.test.ts > Events API > security > put /api/events/1 needs a token
 ✓ tests/events.test.ts > Events API > security > delete /api/events/1 needs a token
 ✓ tests/events.test.ts > Events API > security > rejects a forged token
 ✓ tests/events.test.ts > Events API > security > post /api/events is admin only
 ✓ tests/events.test.ts > Events API > security > put /api/events/1 is admin only
 ✓ tests/events.test.ts > Events API > security > delete /api/events/1 is admin only
 ✓ tests/events.test.ts > Events API > POST /api/events > creates an event with a unique id and all its fields
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects a duplicate event code, ignoring letter case
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"code":""}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"name":"  "}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"category":""}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"startsAt":"tomorrow"}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"price":-1}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"price":"100"}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"seatsAvailable":2.5}
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects invalid input {"seatsAvailable":-1}
 ✓ tests/events.test.ts > Events API > GET /api/events > lists only upcoming events, soonest first
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > updates only the fields that are sent
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > allows an event to keep its own code
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > rejects a code used by another event
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > validates the new values
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > returns 404 for unknown id 999
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > returns 404 for unknown id abc
 ✓ tests/events.test.ts > Events API > DELETE /api/events/:id > removes the event from the list and frees its code
 ✓ tests/events.test.ts > Events API > DELETE /api/events/:id > returns 404 when the event is already gone
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial name, any case
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial venue
 ✓ tests/search.test.ts > GET /api/events/search > filters by category
 ✓ tests/search.test.ts > GET /api/events/search > filters by start date
 ✓ tests/search.test.ts > GET /api/events/search > filters by end date, including that whole day
 ✓ tests/search.test.ts > GET /api/events/search > filters by minimum price
 ✓ tests/search.test.ts > GET /api/events/search > filters by maximum price, inclusive
 ✓ tests/search.test.ts > GET /api/events/search > filters by combined filters
 ✓ tests/search.test.ts > GET /api/events/search > filters by no filters
 ✓ tests/search.test.ts > GET /api/events/search > includes past events only when asked
 ✓ tests/search.test.ts > GET /api/events/search > treats % and _ as normal characters, not wildcards
 ✓ tests/search.test.ts > GET /api/events/search > rejects invalid filter {"minPrice":"cheap"}
 ✓ tests/search.test.ts > GET /api/events/search > rejects invalid filter {"maxPrice":"-1"}
 ✓ tests/search.test.ts > GET /api/events/search > rejects invalid filter {"from":"someday"}
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a normal user and returns a token
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores an attempt to self-register as admin
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > never stores the plain password
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects an email that is already registered (any letter case)
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input {"name":""}
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input {"email":"not-an-email"}
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input {"password":"123"}
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects malformed JSON with 400
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for correct credentials
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > logs in the seeded admin with the admin role
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects bad credentials {"email":"riya@test.com","password":"wrong-password"}
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects bad credentials {"email":"nobody@test.com","password":"secret123"}
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects bad credentials {}
 ✓ tests/config.test.ts > loadConfig > has working defaults for local development
 ✓ tests/config.test.ts > loadConfig > refuses to run in production without real secrets
 ✓ tests/config.test.ts > loadConfig > reads values from the environment

 Test Files  5 passed (5)
      Tests  90 passed (90)
   Start at  14:45:17
   Duration  25.93s (tests 97%, import 2%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.82 |    91.47 |   98.87 |   98.66 |                   
 src               |   98.03 |    94.59 |   91.66 |   97.72 |                   
  app.ts           |   93.75 |    33.33 |      50 |   93.33 | 25                
 src/middleware    |   88.23 |    91.66 |     100 |   86.66 |                   
  errorHandler.ts  |   71.42 |       75 |     100 |   71.42 | 11-12             
 src/routes        |     100 |       50 |     100 |     100 |                   
  authRoutes.ts    |     100 |       50 |     100 |     100 | 8-12              
  eventRoutes.ts   |     100 |       50 |     100 |     100 | 18-30             
 src/services      |     100 |    96.87 |     100 |     100 |                   
  authService.ts   |     100 |       90 |     100 |     100 | 26,53             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.82% ( 252/255 )
Branches     : 91.47% ( 118/129 )
Functions    : 98.87% ( 88/89 )
Lines        : 98.66% ( 222/225 )
================================================================================
```

## Frontend

```

 RUN  v5.1.2 frontend

 ✓ tests/ui.test.jsx > EventCard book button > is enabled for an upcoming event with seats
 ✓ tests/ui.test.jsx > EventCard book button > is disabled when sold out
 ✓ tests/ui.test.jsx > EventCard book button > is disabled once the event has started
 ✓ tests/ui.test.jsx > BookModal > lets the user choose tickets, within the seats available
 ✓ tests/ui.test.jsx > canCancel > allows only confirmed bookings before the event starts

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  14:45:43
   Duration  821ms (environment 59%, import 20%, tests 17%, transform 3%, worker 1%)

```
