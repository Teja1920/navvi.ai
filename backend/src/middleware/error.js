import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Route ${req.method} ${req.originalUrl} not found` } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  if (err.name === 'CastError') { status = 400; message = 'Invalid id'; }
  if (err.code === 11000) { status = 409; message = 'Already exists'; }
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({
    error: {
      message: status >= 500 && env.isProd ? 'Internal server error' : message,
      details: err.details,
    },
  });
}
