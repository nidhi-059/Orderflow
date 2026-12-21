import pool from '../config/db.js';
import { AppError } from '../middleware/errors.js';

const found = (row) => {
  if (!row) throw new AppError(404, 'Product not found');
  return row;
};

export async function listProducts() {
  return (await pool.query('SELECT * FROM products ORDER BY id')).rows;
}

export async function getProduct(id) {
  const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
  return found(rows[0]);
}

export async function createProduct({ name, price, stock }) {
  const { rows } = await pool.query(
    'INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *',
    [name.trim(), price, stock]);
  return rows[0];
}

export async function updateProduct(id, { name, price, stock }) {
  const { rows } = await pool.query(
    'UPDATE products SET name = $1, price = $2, stock = $3 WHERE id = $4 RETURNING *',
    [name.trim(), price, stock, id]);
  return found(rows[0]);
}
