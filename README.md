# Esellerstore — Reseller Marketplace Platform

Seller panel for the Esellerstore reseller marketplace, rebuilt from scratch as a
standalone project: an Express + Prisma API and a React + Tailwind front end.

Sellers copy products out of a shared supplier **storehouse** into their own shop,
mark them up within the profit ceiling of their package, and fulfil the orders that
come back.

---

## Quick start

```bash
npm run install:all   # install API + web dependencies
npm run db:setup      # create the SQLite database and load demo data
npm run dev           # start the API (:4000) and the web app (:5173)
```

Then open http://localhost:5173 and sign in with the demo seller:

```
kapoorriya22@gmail.com / seller123
```

To run the two halves separately use `npm run dev:server` and `npm run dev:client`.

---

## Layout

```
server/            Express API
  prisma/
    schema.prisma  data model (SQLite in dev, Postgres-ready)
    seed.js        demo shop generator
    seed-data.js   reference figures the demo shop reproduces
  src/
    routes/        one router per area of the panel
    middleware/    auth + error handling
    utils/         money, masking, pagination helpers
client/            React + Vite + Tailwind front end
  src/
    layouts/       sidebar, top bar, page shell
    pages/         one component per panel screen
    components/    shared UI: cards, tables, pagination, icons
    lib/           api client, auth context, formatters
```

---

## Screens

Built and matching the reference design:

| Screen | Route |
| --- | --- |
| Dashboard | `/` |
| Products | `/products` |
| Product Reviews | `/products/reviews` |
| Product Storehouse | `/storehouse` |
| Orders | `/orders` |
| Order Details | `/orders/:id` |
| Packages | `/packages` |
| Purchase Packages | `/packages/purchases` |

Waiting on their reference screenshots. The backend for each is already live, so
only the page component is left to build:

Traffic Packages, Affiliate System, Money Withdraw, Conversations, Shop Setting,
Received Refund Request, Commission History, Product Queries, Support Ticket,
Uploaded Files, Transaction Password.

---

## API

All routes are prefixed with `/api`. Everything except `/api/auth/*` and
`/api/health` needs a bearer token from sign-in.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | create a seller account and its shop |
| POST | `/auth/login` | sign in, returns a 30-day token |
| GET | `/auth/me` | current seller and shop |
| GET | `/dashboard` | every figure on the dashboard |
| GET | `/products` | own catalogue, paginated and searchable |
| PATCH | `/products/:id` | edit price, stock, visibility |
| DELETE | `/products/:id` | remove from the shop |
| GET | `/products/reviews/all` | customer reviews |
| GET | `/storehouse` | supplier catalogue |
| GET | `/storehouse/filters` | category and brand dropdowns |
| POST | `/storehouse/add` | copy products into the shop |
| GET | `/orders` | order list plus the three summary tiles |
| GET | `/orders/:id` | order detail, contact details masked |
| PATCH | `/orders/:id/status` | payment, delivery and pick-up status |
| GET | `/packages` | package tiers |
| POST | `/packages/purchase` | buy or switch tier |
| GET | `/packages/purchases` | purchase history |
| GET | `/packages/traffic` | traffic package catalogue |
| GET/PATCH | `/shop` | shop settings |
| POST | `/shop/transaction-password` | set or change it |
| GET | `/shop/notifications` | bell dropdown |
| GET/POST | `/finance/withdraws` | balance withdrawals |
| GET | `/finance/commissions` | commission history |
| GET/PATCH | `/support/refunds` | refund requests |
| GET/POST | `/support/queries` | product questions |
| GET/POST | `/support/tickets` | support tickets |
| GET/POST | `/support/conversations` | customer chat |
| GET | `/support/files` | uploaded files |

---

## Business rules

**Package profit ceiling.** Each tier caps how far above the storehouse cost a
seller may price a product: Silver 20%, Platinum 25%, Diamond 30%. The API rejects
a selling price above the ceiling or below cost.

**Upload limit.** A tier also caps catalogue size (200 / 500 / 10,000). Copying from
the storehouse stops at the remaining allowance rather than failing outright.

**Order money.** `profit = total − storehousePrice`, and line items always add back
up to the order total, so the totals block on the order detail screen reconciles.

**Masked contacts.** Customer email, phone and address are masked server-side before
the order detail response leaves the API.

---

## Demo data

`npm run db:setup` builds a shop that reproduces the reference panel exactly:

| | |
| --- | --- |
| Products | 3,582 across 12 categories |
| Orders | 140 |
| Turnover | $65,103.29 |
| Profit | $14,822.18 |
| Delivered / on the way | 27 / 113 |
| Previous month sales | $17,714.20 |
| Package | diamond shop, expires 2031-12-21 |

Order dates are anchored to the seeding date: nothing in the current month, one
block in the previous month, the rest spread across the eleven months before it.

Product photos come from `picsum.photos`. Offline, each tile falls back to a
generated placeholder, so no screen ever shows a broken image.

---

## Configuration

`server/.env`:

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
```

For production, point `DATABASE_URL` at Postgres and change the `provider` in
`server/prisma/schema.prisma` to `postgresql`.
