import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import './types/express'; // Load Express type augmentations
import { connectDB } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './config/logger';
import authRoutes from './routes/auth';
import subjectRoutes from './routes/subjects';
import taskRoutes from './routes/tasks';
import sessionRoutes from './routes/sessions';
import pomodoroRoutes from './routes/pomodoro';
import noteRoutes from './routes/notes';
import analyticsRoutes from './routes/analytics';
import streakRoutes from './routes/streak';
import uploadRoutes from './routes/uploads';
import { startCronJobs } from './jobs/cronJobs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Logging middleware
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/pomodoro', pomodoroRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/streak', streakRoutes);
app.use('/api/uploads', uploadRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start cron jobs
startCronJobs();

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

export default app;
