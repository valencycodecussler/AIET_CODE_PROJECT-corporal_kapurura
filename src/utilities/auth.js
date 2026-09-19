const jwt = require('jsonwebtoken');

const jwtSecret = process.env.JWT_SECRET || process.env.SESSION_SECRET || 'development-only-jwt-secret';

function createToken(user) {
  // JWT allows API clients to authenticate without storing a server-side session.
  return jwt.sign(
    { id: user.id, username: user.username },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

function authenticate(req, res, next) {
  const authorization = req.get('authorization');
  const token = authorization && authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : null;

  if (token) {
    try {
      req.user = jwt.verify(token, jwtSecret);
      return next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  if (req.session.user) {
    req.user = req.session.user;
    return next();
  }

  return res.status(401).json({ error: 'Authentication required' });
}

module.exports = { authenticate, createToken };