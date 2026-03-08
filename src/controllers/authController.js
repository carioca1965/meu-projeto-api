const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

/**
 * POST /auth/login
 * Body: { username, password }
 * Returns JWT if credentials match env AUTH_USER / AUTH_PASSWORD.
 */
function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'username e password são obrigatórios' });
    }
    if (username !== authConfig.authUser || password !== authConfig.authPassword) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    const token = jwt.sign(
      { username, sub: username },
      authConfig.jwtSecret,
      { expiresIn: authConfig.jwtExpiresIn }
    );
    res.status(200).json({ token, expiresIn: authConfig.jwtExpiresIn });
  } catch (err) {
    next(err);
  }
}

module.exports = { login };
