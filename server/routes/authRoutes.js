const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const authController = require('../controllers/authController');

// Registration
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password too short'),
    body('role').optional().isIn(['user','admin','super-admin'])
  ],
  authController.register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').exists()
  ],
  authController.login
);

// Refresh token (reads httpOnly cookie)
// NOTE: Protect with csurf if you enable csurf on these routes. In server.js we didn't enable csurf for /api/auth; you can enable it as needed.
router.post('/refresh', authController.handleRefreshToken);

// Logout
router.post('/logout', authController.logout);

// If you want to expose CSRF token to SPA (after a GET request) - this route should be protected by csurf
router.get('/csrf-token', authController.getCsrfToken);

module.exports = router;
