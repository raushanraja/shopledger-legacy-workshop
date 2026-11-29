# ShopLedger contributor guide

## Project shape

ShopLedger is a CommonJS Node/Express point-of-sale app with a browser UI, Khata ledger, inventory tracking, GST calculations, coupons, reports, and printable invoices.

- `server.js` creates the Express app, serves `public/`, mounts the API routers, and serves printable invoice HTML.
- `config.js` contains the port, shop details, GST slabs, inventory defaults, admin key, and coupon definitions.
- `routes/` contains the Express handlers for orders, products, customers, and reports.
- `lib/` contains business logic for orders, inventory, storage, pricing, tax, coupons, ledger, invoices, reports, and dates.
- `public/` contains `index.html`, `js/app.js`, and `css/style.css`.
- `data/db.json` is the application’s JSON data store. It contains products, orders, customers, settlements, audit entries, and ID counters.

## CodeGraph

This repository has an initialized CodeGraph index in `.codegraph/`. Use the `codegraph_*` tools for structural questions and before changing code that calls or is called by other modules.

| Need | Tool |
|---|---|
| Understand a feature or trace a flow across files | `codegraph_explore` |
| Build focused context before a task | `codegraph_context` |
| Find a symbol by name | `codegraph_search` |
| Read a symbol with its callers and callees | `codegraph_node` |
| Find callers or callees | `codegraph_callers`, `codegraph_callees` |
| Check the impact of changing a symbol | `codegraph_impact` |
| List indexed project files | `codegraph_files` |
| Check index health | `codegraph_status` |

Prefer CodeGraph over grep for symbol definitions, signatures, call relationships, and impact. Trust its structural results without re-checking the same question with text search. Use `rg` for literal strings, comments, and exact text. The index may take about a second to include recent edits. If CodeGraph reports that this project is not indexed, stop querying it and use source search until it is initialized again.

## Useful local tools

- `rg` and `rg --files` find literal text and files quickly.
- `jq` is useful for inspecting `data/db.json` without changing it.
- `git blame <file>` and `git log -- <file>` help trace the history of a handler or module.
- `rsvg-convert` can render SVG files for visual inspection. Keep preview output outside the repository unless the task asks for an image artifact.
- `package.json` defines `npm start` as `node server.js`. Its `npm test` script is a placeholder that exits with an error because no test suite is configured.

## Data and behavior notes

- `lib/store.js` synchronously reads and rewrites the entire `data/db.json` file. Treat edits to this file as application data changes, not routine code formatting.
- Product stock fields are `stock` and `reserved`. Order line items use `id` for the product ID and `qty` for quantity.
- `routes/orders.js` handles order creation and cancellation. Check `lib/inventory.js` and `lib/orders.js` together when tracing stock changes.
- Tax rates are resolved from line-item `hsn` values by `lib/tax.js`. `lib/invoice.js` separately computes printable invoice figures, so consult `lib/reports.js` when investigating invoice reconciliation.
- The package uses CommonJS and currently declares Express 4 and body-parser. Match the existing style when making scoped changes.
