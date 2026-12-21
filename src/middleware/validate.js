import { AppError } from './errors.js';

export const isPositiveInt = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647;

export function validateId(req, res, next) {
  if (!isPositiveInt(Number(req.params.id))) throw new AppError(400, 'Invalid id');
  next();
}

export function validateProduct(req, res, next) {
  const { name, price, stock } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 150) {
    throw new AppError(400, 'name must be 1-150 characters');
  }
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(price))) {
    throw new AppError(400, 'price must be non-negative with up to 2 decimals');
  }
  if (!(stock === 0 || isPositiveInt(stock))) {
    throw new AppError(400, 'stock must be a non-negative integer');
  }
  next();
}

export function validateOrder(req, res, next) {
  const items = req.body?.items;
  const valid = Array.isArray(items) && items.length > 0 && items.length <= 100 &&
    items.every((i) => isPositiveInt(i?.productId) && isPositiveInt(i?.quantity));
  if (!valid) {
    throw new AppError(400, 'items must be a list of positive integer productId and quantity');
  }
  next();
}
