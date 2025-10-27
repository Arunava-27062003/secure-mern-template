const jwt = require('jsonwebtoken');
const { verifyAccessToken } = require('../utils/token');

// requireAuth middleware
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Missing Authorization header' });

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ message: 'Invalid Authorization header format' });

    const token = parts[1];
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired access token' });
    }

    // Attach user info to req
    req.user = {
      id: payload.sub,
      role: payload.role
    };
    next();
  } catch (err) {
    next(err);
  }
}

// requireRole higher-order function
function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthenticated' });
    if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden - insufficient role' });
    next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};
