# ShopLedger

ShopLedger is an Express application for wholesale and retail billing, inventory, invoices, and customer ledgers.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set a private `ADMIN_KEY` before using the admin export endpoint.
3. Start the server with `npm start` and open <http://localhost:3000>.

On first use, the app creates `data/db.json` from the empty `data/db.example.json` template. The generated database is ignored by Git so customer and order data stays local.

## Tests

Run the existing test suite with `node --test`.
