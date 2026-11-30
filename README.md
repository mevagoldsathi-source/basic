# Mevagold — Next.js + MongoDB

Kashmiri kesar storefront (walnuts marked "coming soon").
React front end, Node API routes, MongoDB for orders. One codebase, one deploy.

## Run locally

1. **Install Node 18.18+** (nodejs.org).
2. **Free database:** create a cluster at mongodb.com/atlas → *Database Access*: add a user →
   *Network Access*: allow your IP (use `0.0.0.0/0` for now) → *Connect → Drivers*: copy the URI.
3. ```bash
   cd mevagold-next
   cp .env.example .env.local     # then paste your MONGODB_URI and set ADMIN_KEY
   npm install
   npm run dev
   ```
4. Open <http://localhost:3000>. Place a test order, then open <http://localhost:3000/admin>,
   enter your `ADMIN_KEY`, and you'll see it. Change its status as you pack and ship.

## What lives where

| Path | Purpose |
|---|---|
| `lib/config.js` | UPI ID, bank details, shipping rules, contact email |
| `lib/products.js` | Catalogue. `status: "soon"` → `"live"` launches walnuts |
| `app/api/orders/route.js` | Validates, recomputes prices server-side, saves to MongoDB |
| `app/admin/page.jsx` | Order list + status updates (protected by `ADMIN_KEY`) |
| `components/` | Header, hero scene, catalog, cart drawer, checkout |
| `app/styles/` | Design tokens and component CSS |

The server never trusts the browser's prices: it rebuilds every order total from `products.js`.

## Order alerts

Set `NOTIFY_WEBHOOK_URL` to a Slack, Discord or Make/Zapier webhook and every new order pings you.

## Deploy (Vercel + Atlas)

1. Push to GitHub. 2. vercel.com → *Import* the repo (framework: Next.js, nothing to configure).
3. Add `MONGODB_URI`, `ADMIN_KEY`, `NOTIFY_WEBHOOK_URL` under *Settings → Environment Variables*.
4. In Atlas *Network Access*, allow `0.0.0.0/0` (Vercel uses changing IPs).
5. Deploy, then attach your domain under *Settings → Domains*.

## Payments

The checkout shows a UPI QR with the exact cart total filled in, and the customer enters the
transaction ID. UPI cannot notify a website, so you still match each UTR against your bank
statement in `/admin`. Razorpay Payment Links is the way to automate that step later.
