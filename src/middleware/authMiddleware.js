const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

/**
 * Middleware that verifies JWT from Authorization: Bearer <token>.
 * On success, sets req.user with the decoded payload and calls next().
 * On failure, responds with 401 and does not call next().
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não informado. Use: Authorization: Bearer <token>' });
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, authConfig.jwtSecret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
}

module.exports = { authMiddleware };
