/**
 * Global error handler. Uses err.statusCode if present, otherwise 500.
 * Responds with JSON and a clear message.
 */
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
