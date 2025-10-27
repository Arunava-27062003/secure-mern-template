// server/server.js
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const csurf = require('csurf');
const morgan = require('morgan');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const protectedRoutes = require('./routes/protectedRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

/** MongoDB connect */
mongoose.set('strictQuery', true);
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

/** Basic middleware */
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/** CORS setup
 * - Use comma-separated CORS_ORIGIN in .env (e.g. http://localhost:5173)
 * - Echo exact origin from the whitelist when allowed
 * - credentials: true is required for cookies
 */
const rawOrigins = (process.env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl / Postman / serverside)
    if (!origin) return callback(null, true);
    if (rawOrigins.length === 0) return callback(null, true); // dev convenience
    if (rawOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token', 'x-skip-refresh'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

// Friendly CORS error response
app.use((err, req, res, next) => {
  if (err && err.message && err.message.includes('Origin')) {
    return res.status(403).json({ message: err.message });
  }
  next(err);
});

/** CSRF protection (applied AFTER auth routes) */
const csrfProtection = csurf({
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
});

/** Routes */
// health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Auth routes (login/refresh/logout) — keep these OUTSIDE csurf so refresh (cookie-based) works
app.use('/api/auth', authRoutes);

// Apply CSRF protection to other /api routes (optional)
app.use('/api', csrfProtection);

// Protected API routes
app.use('/api/data', protectedRoutes);

// Final error handler
app.use(errorHandler);

/** Start */
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
