# Repository Guidelines

## Project Structure & Module Organization

`server.js` creates the Express app and mounts API routers. Keep HTTP handling in `routes/` (`orders.js`, `products.js`, `customers.js`, `reports.js`) and reusable business logic in `lib/` (orders, inventory, pricing, tax, coupons, ledger, dates, invoices, reports, and storage). `config.js` holds shop, tax, inventory, coupon, and port settings. The browser UI is in `public/` (`index.html`, `js/app.js`, `css/style.css`). `data/db.json` is application state; `docs/` contains documentation and `test/` contains automated tests.

## Build, Test, and Development Commands

- `npm install` installs dependencies listed in `package.json`.
- `npm start` starts the app at `http://localhost:3000`; set `PORT` to change the port.
- `node --test` runs the existing Node.js test suite.
- `npm test` is currently a placeholder that exits with an error; use `node --test` instead.

There is no separate build, lint, or formatting script.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`, `module.exports`), four-space indentation, single quotes, and semicolons. Use descriptive `camelCase` names and match the surrounding use of `var`. Name route files for plural resources. Keep request/response handling in `routes/` and business rules in `lib/`.

## Testing Guidelines

Tests use Node's built-in `node:test` and `node:assert/strict`; no coverage threshold is configured. Name test files `*.test.js` under `test/`. Add tests for changed calculations and route behavior. Use isolated sample data or temporary copies; do not run tests against the live `data/db.json`.

## Commits & Pull Requests

No Git history is available in this checkout to establish a commit convention. Prefer short imperative subjects, such as `Fix order cancellation stock release`. Pull requests should explain user-visible changes, list verification commands and results, link related issues, and include screenshots for browser UI changes.

## Configuration & Data Safety

Use `PORT` for the listening port and `config.js` for shop defaults. Treat `data/db.json` as live application state: preserve customer and order records, keep test data isolated, and never commit production credentials or secrets.
