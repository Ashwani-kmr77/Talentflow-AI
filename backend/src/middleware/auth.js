const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { User } = require('../models');

async function requireAuth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ message: 'Authentication required.' });
    const payload = jwt.verify(token, jwtSecret);
    const user = await User.findById(payload.sub).select('-passwordHash').populate('tenantId', 'name slug status');
    if (!user || !user.active) return res.status(401).json({ message: 'Account is unavailable.' });
    if (!user.tenantId || user.tenantId.status !== 'active') return res.status(403).json({ message: 'Company workspace is unavailable.' });
    req.user = user;
    req.tenantId = user.tenantId._id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired session.' });
  }
}

function allowRoles(...roles) {
  return (req, res, next) => roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'Insufficient permissions.' });
}

module.exports = { requireAuth, allowRoles };
