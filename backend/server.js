require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('@exortek/express-mongo-sanitize');
const hpp = require('hpp');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ──────────────────────────────────────────────────────────────────────────────
//  SECURITY MIDDLEWARE (order matters!)
// ──────────────────────────────────────────────────────────────────────────────

// 1. Stripe webhook route MUST be before express.json() (needs raw body)
const stripeRoutes = require('./routes/stripe');
app.use('/api/stripe', stripeRoutes);

// 2. Helmet — sets secure HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://js.stripe.com'],
      frameSrc: ["'self'", 'https://js.stripe.com'],
      connectSrc: ["'self'", 'https://api.stripe.com'],
      imgSrc: ["'self'", 'data:', 'https:', 'http:'],
    },
  },
}));

// 3. CORS — whitelist only frontend URL
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3001',
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: Origin ${origin} not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 4. Body parsers
app.use(express.json({ limit: '10kb' })); // limit request body size
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 5. Cookie parser
app.use(cookieParser(process.env.COOKIE_SECRET));

// 6. NoSQL Injection — strip $ and . from request body/params/query
app.use(mongoSanitize({ replaceWith: '_' }));

// 7. HTTP Parameter Pollution — prevent duplicate query params
app.use(hpp({ whitelist: ['sort', 'category', 'rating'] }));

// 8. Global rate limiter (per IP)
const globalLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 200,
  message: { success: false, message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test',
});
app.use('/api', globalLimiter);

// 9. Logger (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ──────────────────────────────────────────────────────────────────────────────
//  ROUTES
// ──────────────────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/products/:productId/reviews', require('./routes/reviews'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/coupons', require('./routes/coupons'));

// Health check
app.get('/api/health', (req, res) => res.json({ success: true, status: 'NexCart API running ✅', env: process.env.NODE_ENV }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));

// ──────────────────────────────────────────────────────────────────────────────
//  GLOBAL ERROR HANDLER
// ──────────────────────────────────────────────────────────────────────────────
app.use(errorHandler);

// ──────────────────────────────────────────────────────────────────────────────
//  START SERVER
// ──────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`
🚀 NexCart API running on port ${PORT}
📦 Environment: ${process.env.NODE_ENV}
🔒 Security: Helmet + Rate Limit + NoSQL Sanitize + HPP
💳 Stripe: ${process.env.STRIPE_SECRET_KEY ? 'Configured' : '⚠️ Not configured'}
    `);
  });
};

start();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err.message);
  process.exit(1);
});

module.exports = app;
