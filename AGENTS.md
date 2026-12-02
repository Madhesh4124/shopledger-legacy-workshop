# ShopLedger

## Stack
- Node.js with CommonJS modules.
- Express 4 serves the API and `public/`; `body-parser` parses JSON request bodies.
- The browser UI is plain HTML, CSS, and JavaScript.
- Application records are stored in `data/db.json`.

## Module map
- `routes/customers.js` — lists customers and settlements; records Khata settlements.
- `routes/orders.js` — lists and reads orders; places and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalizes, validates, calculates, and lists coupons.
- `lib/dates.js` — formats today’s date and normalizes date keys / fiscal years.
- `lib/inventory.js` — finds products, checks sellable stock, reserves/releases stock, and summarizes inventory.
- `lib/invoice.js` — computes invoice figures and renders printable invoice HTML.
- `lib/ledger.js` — customer balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — adds, finds, lists, and cancels orders.
- `lib/pricing.js` — calculates subtotal, coupon discount, GST, and checkout totals.
- `lib/reports.js` — dashboard summary and stored-order vs invoice reconciliation.
- `lib/store.js` — reads and writes `data/db.json` and appends audit entries.
- `lib/tax.js` — resolves item GST rates and splits totals into CGST and SGST.

## Commands
- Start the app: `node server.js` (equivalent to the package `start` script).
- Run tests: `node --test` (Node’s built-in test runner).

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
- Invoice total and GST breakdown do not match what the customer was billed.
- Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
