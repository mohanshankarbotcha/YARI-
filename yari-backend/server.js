import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import connectDB from './config/db.js';
import seedDatabase from './seed.js';
import errorHandler from './middleware/errorHandler.js';

// Routes
import authRoutes from './routes/auth.routes.js';
import filesRoutes from './routes/files.routes.js';
import noticesRoutes from './routes/notices.routes.js';
import timetableRoutes from './routes/timetable.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

// ──── Middleware ────────────────────────────────────────────────────

// 1. Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 2. CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Security headers
app.use(helmet());

// 4. Logging (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ──── Rate Limiting ────────────────────────────────────────────────

// General: 200 req / 15 min / IP (disabled in test mode)
if (process.env.NODE_ENV !== 'test') {
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later' },
  });
  app.use(generalLimiter);
}

// Auth: 10 req / 15 min / IP — applied only to login (disabled in test mode)
if (process.env.NODE_ENV !== 'test') {
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many login attempts, please try again later' },
  });
  app.use('/api/auth/login', authLimiter);
}

// ──── Static Files ─────────────────────────────────────────────────

app.use('/uploads', express.static('uploads'));

// ──── Routes ───────────────────────────────────────────────────────

app.use('/api/auth',      authRoutes);
app.use('/api/files',     filesRoutes);
app.use('/api/notices',   noticesRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/admin',     adminRoutes);

// ──── Health Check ─────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// ──── Global Error Handler ─────────────────────────────────────────

app.use(errorHandler);

// ──── Start Server ─────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 YARI server on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Only auto-start when NOT in test mode — tests import `app` directly
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
