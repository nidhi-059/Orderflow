import pool from '../config/db.js';
import { AppError } from '../middleware/errors.js';

export async function placeOrder(items) {
  // Combine duplicate products into one line each
  const wanted = new Map();
  for (const { productId, quantity } of items) {
    wanted.set(productId, (wanted.get(productId) ?? 0) + quantity);
  }

  const client = await pool.connect(); // ONE connection for the whole transaction
  let broken;
  try {
    await client.query('BEGIN');

    // Lock the rows. A competing order waits here until we COMMIT or ROLLBACK.
    // ORDER BY id gives a consistent lock order, which avoids deadlocks.
    const { rows: products } = await client.query(
      'SELECT id, stock FROM products WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE',
      [[...wanted.keys()]]);
    if (products.length !== wanted.size) throw new AppError(404, 'Product not found');

    for (const p of products) {
      if (p.stock < wanted.get(p.id)) {
        throw new AppError(409, `Insufficient stock for product ${p.id}`);
      }
    }

    const { rows: [order] } = await client.query(
      'INSERT INTO orders (total_amount) VALUES (0) RETURNING id');

    for (const { id } of products) {
      const quantity = wanted.get(id);
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [quantity, id]);
      // Price comes from the database, never from the client
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         SELECT $1, id, $2, price FROM products WHERE id = $3`,
        [order.id, quantity, id]);
    }

    // SQL does the money arithmetic, so there is no floating-point error
    const { rows: [saved] } = await client.query(
      `UPDATE orders SET total_amount =
         (SELECT SUM(quantity * price) FROM order_items WHERE order_id = $1)
       WHERE id = $1 RETURNING *`,
      [order.id]);

    await client.query('COMMIT');
    return saved;
  } catch (err) {
    await client.query('ROLLBACK').catch((e) => { broken = e; });
    throw err;
  } finally {
    client.release(broken); // a broken connection is discarded
  }
}

export async function listOrders() {
  return (await pool.query('SELECT * FROM orders ORDER BY created_at DESC, id DESC')).rows;
}

export async function getOrder(id) {
  const { rows } = await pool.query(
    `SELECT o.*, json_agg(json_build_object(
        'productId', p.id, 'name', p.name,
        'quantity', i.quantity, 'price', i.price::text) ORDER BY i.id) AS items
     FROM orders o
     JOIN order_items i ON i.order_id = o.id
     JOIN products p ON p.id = i.product_id
     WHERE o.id = $1 GROUP BY o.id`,
    [id]);
  if (!rows[0]) throw new AppError(404, 'Order not found');
  return rows[0];
}
