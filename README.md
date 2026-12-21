# OrderFlow

Order management API (Node.js, Express, PostgreSQL) with ACID order placement.

## Setup (Windows PowerShell)

```powershell
npm install
Copy-Item .env.example .env   # then set PGPASSWORD (skip if .env exists)
# Skip these three if you already created the database
createdb -h localhost -U postgres orderflow
psql -h localhost -U postgres -d orderflow -f database/schema.sql
psql -h localhost -U postgres -d orderflow -f database/seed.sql
npm run dev
```

## Architecture

Request → route → validation → controller → service → PostgreSQL

| File | Purpose |
|---|---|
| `server.js` | Starts the HTTP server |
| `src/app.js` | Connects middleware and routes |
| `src/config/db.js` | Connection pool |
| `src/routes/` | Maps URLs to handlers |
| `src/controllers/` | Turns requests into service calls and responses |
| `src/services/` | SQL and business rules, including the transaction |
| `src/middleware/` | Validation and error handling |
| `database/` | Schema, sample data, failure simulation |

Data model: one order has many order items, and each item refers to one product.
`order_items.price` keeps the price at purchase time.

## ACID

| Property | How | Why it matters |
|---|---|---|
| Atomicity | `BEGIN`, `COMMIT`, `ROLLBACK` | No lost stock without an order |
| Consistency | `CHECK`, `NOT NULL`, foreign keys | Invalid data is rejected even if code has a bug |
| Isolation | `SELECT ... FOR UPDATE` | Two buyers cannot both take the last item |
| Durability | PostgreSQL write-ahead log (default settings) | Committed orders survive restarts |

With the default READ COMMITTED level, the second buyer waits for the lock,
then reads the updated stock (0) and gets 409.

## Postman tests

Base URL: `http://localhost:3000`. For bodies choose **Body → raw → JSON**.

| Request | Body | Expected |
|---|---|---|
| GET `/api/products` | none | 200, list |
| GET `/api/products/1` | none | 200, product |
| POST `/api/products` | `{"name":"Webcam","price":"1499.00","stock":10}` | 201, product |
| PUT `/api/products/1` | `{"name":"Wireless Mouse","price":"649.00","stock":25}` | 200, product |
| POST `/api/orders` | `{"items":[{"productId":1,"quantity":2}]}` | 201, order; stock drops by 2 |
| GET `/api/orders` | none | 200, order history |
| GET `/api/orders/{id}` | none | 200, order with items |
| POST `/api/orders` | `{"items":[{"productId":1,"quantity":9999}]}` | 409, insufficient stock |
| POST `/api/orders` | `{"items":[{"productId":999,"quantity":1}]}` | 404, product not found |
| POST `/api/orders` | `{"items":[{"productId":1,"quantity":-1}]}` | 400 |
| POST `/api/orders` | `{"items":[]}` | 400 |
| GET `/api/products/abc` | none | 400, invalid id |

## Rollback test

This fails the item insert *after* the order row is created and stock is deducted.

1. Note the stock of product 1 and the number of orders.
2. `psql -h localhost -U postgres -d orderflow -f database/break_orders.sql`
3. Send a valid order. Expect 500.
4. Check again: stock and order count are unchanged.
5. `psql -h localhost -U postgres -d orderflow -f database/fix_orders.sql`

Order IDs may skip a number afterwards. Sequences are not rolled back.

## Concurrency and durability tests

With the server running, in a second terminal run `npm run test:concurrency`.
Expect statuses 201 and 409, stock 0, and `PASS`.

For durability, place an order, restart the server and PostgreSQL, then fetch it again.

## Questions to practise

1. Why must all transaction queries use the same `client`?
2. What could happen without `FOR UPDATE`?
3. Why lock products in ID order?
4. Why is the price not accepted from the customer?

## Limitations

No authentication, pagination, order cancellation or idempotency keys.
A retried POST can create a second order.

## Frontend

`public/index.html` is served by Express. Run `npm run dev` and open http://localhost:3000.
