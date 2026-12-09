import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Routes
import authRoutes from './routes/auth.routes';
import studentRoutes from './routes/student.routes';
import riskRoutes from './routes/risk.routes';
import interventionRoutes from './routes/intervention.routes';
import notificationRoutes from './routes/notification.routes';
import analyticsRoutes from './routes/analytics.routes';
import auditRoutes from './routes/audit.routes';

// Memory store
import { memoryStore } from './store/memoryStore';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/srews';

// ── Security middleware ────────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 2000 }));

// ── Request middleware ─────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({
    status: 'ok',
    timestamp: new Date(),
    service: 'SREWS Backend API',
    mlEngine: 'XGBoost v1.0',
    mode: mongoose.connection.readyState === 1 ? 'MongoDB' : 'MemoryStore',
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/audit-logs', auditRoutes);

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Database connection with in-memory fallback ────────────────────────────────
async function startServer() {
  await memoryStore.seed();

  app.listen(PORT, () => {
    console.log(`🚀 SREWS Backend running on port ${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health`);
    console.log(`   API Base URL: http://localhost:${PORT}/api`);
  });

  try {
    const mongoTarget = MONGODB_URI.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/]+)/i)?.[1]
      || 'configured MongoDB cluster';
    const database = MONGODB_URI.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i)?.[1];
    const target = database ? `${mongoTarget}/${database}` : mongoTarget;
    console.log(`⏳ Attempting MongoDB connection at: ${target}`);
    void mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 1500 })
      .then(() => console.log(`✅ MongoDB connected successfully at: ${target}`))
      .catch((err: Error) => {
        console.log(`ℹ️  MongoDB unavailable (${err.message}). MemoryStore remains active.`);
      });
  } catch (err: any) {
    console.log(`ℹ️  MongoDB configuration error (${err.message}). MemoryStore remains active.`);
  }
}

startServer();

export default app;
