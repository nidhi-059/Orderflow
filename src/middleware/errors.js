export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON' });
  }
  // 23514 = CHECK violation, 22003 = number too large
  if (['23514', '22003'].includes(err.code)) {
    return res.status(400).json({ error: 'Value not allowed' });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  // Never leak internal database details to clients
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}
