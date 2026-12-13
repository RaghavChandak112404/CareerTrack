const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { env } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const importRoutes = require('./routes/importRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const syncRoutes = require('./routes/syncRoutes');
const interviewRoutes = require('./routes/interviewRoutes');

const app = express();

// Trust proxy when deployed behind a reverse proxy (e.g., Render, Railway, Nginx)
if (env.isProduction) {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet());

// Restricted CORS for configured frontend origin
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// Body and cookie parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// HTTP request logging outside test environment
if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// API rate limiting
app.use('/api/v1', apiLimiter);

// Health check
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    },
  });
});

// Feature routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/imports', importRoutes);
app.use('/api/v1/integrations', integrationRoutes);
app.use('/api/v1/sync', syncRoutes);
app.use('/api/v1/interviews', interviewRoutes);

// 404 and global error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
