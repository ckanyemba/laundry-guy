# Laundry Guy: server

The bookings API: Express, MongoDB and Google sign-in.

## Run it

You need Node 22 or later and a MongoDB database (local, or a free Atlas cluster).

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:4000
npm test               # uses a temporary database, downloaded on first run
```

For `GOOGLE_CLIENT_ID`, create an OAuth client of type "Web application" in Google Cloud Console and add the website's address under "Authorised JavaScript origins".

## Routes

| Route | Who | What it does |
|---|---|---|
| `GET /api/health` | Anyone | Checks the API and database |
| `POST /api/auth/google` | Anyone | Signs in with `{ credential }`, the ID token from Google's sign-in button |
| `GET /api/auth/me` | Anyone | The signed-in user, or `null` |
| `POST /api/auth/logout` | Anyone | Signs out |
| `POST /api/bookings` | Customer | Requests a collection or drop-off |
| `GET /api/bookings` | Customer | Their 50 most recent bookings |
| `GET /api/bookings/:id` | Customer | One of their bookings |
| `POST /api/bookings/:id/cancel` | Customer | Cancels, until washing starts |
| `GET /api/admin/bookings` | Owner | Open bookings by date, 50 a page. Takes `?status=` and `?page=` |
| `PATCH /api/admin/bookings/:id` | Owner | Sets `status`, `total` (rand) or both |

A booking moves through `requested`, `confirmed`, `in_progress`, `ready` and `completed`, or is `cancelled`.

The owner is anyone whose Google email is in `ADMIN_EMAILS`.

## Calling it from the website

The session is a first-party cookie, so the browser must reach the API through the website's own address. Add a rewrite to the client's `next.config.ts` that sends `/api/:path*` to this server. Calling the server's own address from the browser won't work.

Changes are only accepted from the addresses in `CLIENT_ORIGINS`.

## Deploying to Vercel

Create a second Vercel project with the root directory set to `server`, and add the variables from `.env.example`. The Atlas cluster must accept connections from Vercel.
