const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

// Public test route (already protected by csurf in server.js chain)
router.get('/public', (req, res) => {
  res.json({ data: 'This is public under /api/data' });
});

// Dashboard, requires authentication (any role)
router.get('/dashboard', requireAuth, (req, res) => {
  res.json({ message: 'Welcome to dashboard', user: req.user });
});

// Admin-only route
router.get('/admin', requireAuth, requireRole(['admin', 'super-admin']), (req, res) => {
  res.json({ secretAdminData: 'Only for admins/super-admins' });
});

// Super-admin only
router.get('/super', requireAuth, requireRole(['super-admin']), (req, res) => {
  res.json({ secretSuperAdminData: 'Only for super-admins' });
});

module.exports = router;
