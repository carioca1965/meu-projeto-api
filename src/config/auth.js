/**
 * Auth configuration: JWT secret and optional expiration.
 * Credentials for basic login are read from env (AUTH_USER, AUTH_PASSWORD).
 */
module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  authUser: process.env.AUTH_USER || 'admin',
  authPassword: process.env.AUTH_PASSWORD || 'admin123'
};
