/**
 * StartupScout Server with MongoDB Integration
 * 
 * Enhanced Express.js server with MongoDB database integration,
 * user authentication, and comprehensive error handling.
 * 
 * Features:
 * - MongoDB connection with retry logic
 * - User authentication and authorization
 * - Security middleware (helmet, rate limiting)
 * - Comprehensive error handling and logging
 * - Database health checks and monitoring
 * - Graceful shutdown handling
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

// Database imports
const { connectToDatabase, setupEventListeners, healthCheck } = require('./config/database');
const { initializeDatabase, runMaintenance } = require('./utils/database');

// Import existing services
const dataProcessingService = require('./services/dataProcessingService');

// Import models
const User = require('./models/User');

// Import routes
const authRoutes = require('./routes/auth');
const startupRoutes = require('./routes/startups');
const paymentRoutes = require('./routes/payments');
// const webhookRoutes = require('./routes/webhooks'); // Temporarily disabled - file was deleted

// Import error handling
const { globalErrorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

/**
 * Security Configuration
 */
// Helmet for security headers
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development, enable in production
  crossOriginEmbedderPolicy: false
}));

// Rate limiting configuration
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil((parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000) / 1000)
  },
  standardHeaders: true, // Return rate limit info in the `RateLimitInfo` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Apply rate limiting to API routes
app.use('/api/', limiter);

/**
 * CORS Configuration
 */
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://127.0.0.1:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.options('*', cors()); // Handle preflight requests

/**
 * Middleware Configuration
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} - ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

/**
 * Routes Configuration
 */
// Webhook routes (must be before express.json middleware)
// app.use('/api/webhooks', webhookRoutes); // Temporarily disabled - webhooks file was deleted

// Authentication routes
app.use('/api/auth', authRoutes);

// Startup management routes
app.use('/api/startups', startupRoutes);

// Payment routes
app.use('/api/payments', paymentRoutes);

/**
 * Database Health Check Route
 */
app.get('/api/health/database', async (req, res) => {
  try {
    const dbHealth = await healthCheck();
    
    if (dbHealth.status === 'healthy') {
      res.status(200).json({
        success: true,
        ...dbHealth
      });
    } else {
      res.status(503).json({
        success: false,
        ...dbHealth
      });
    }
  } catch (error) {
    console.error('Database health check failed:', error);
    res.status(503).json({
      success: false,
      status: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Enhanced Health Check Route
 */
app.get('/api/health', async (req, res) => {
  try {
    const dbHealth = await healthCheck();
    
    res.status(200).json({
      status: 'Server is running',
      timestamp: new Date().toISOString(),
      port: PORT,
      environment: process.env.NODE_ENV || 'development',
      openaiConfigured: !!process.env.OPENAI_API_KEY,
      database: {
        connected: dbHealth.connected,
        status: dbHealth.status
      },
      version: '2.0.0'
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(500).json({
      status: 'Server error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * User Statistics Route (for admin dashboard)
 */
app.get('/api/admin/stats', async (req, res) => {
  try {
    // TODO: Add authentication middleware to protect admin routes
    const userStats = await User.getStats();
    
    res.json({
      success: true,
      stats: userStats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Failed to get user stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve user statistics',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Existing Opportunities Routes
 * Enhanced with user tracking (when authentication is added)
 */
app.get('/api/opportunities', async (req, res) => {
  try {
    const refresh = req.query.refresh === 'true';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;

    console.log(`📊 Fetching opportunities (refresh: ${refresh}, page: ${page}, limit: ${limit})`);

    // TODO: Get user preferences if authenticated
    // const userId = req.user?.id;
    // const user = userId ? await User.findById(userId) : null;

    const response = await dataProcessingService.processMarketData(refresh);

    if (response && response.startupIdeas) {
      const opportunities = response.startupIdeas || [];
      
      // Implement pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedOpportunities = opportunities.slice(startIndex, endIndex);

      // TODO: Track user view if authenticated
      // if (userId) {
      //   await User.findByIdAndUpdate(userId, {
      //     $inc: { 'stats.opportunitiesViewed': paginatedOpportunities.length }
      //   });
      // }

      res.json({
        success: true,
        opportunities: paginatedOpportunities,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(opportunities.length / limit),
          totalItems: opportunities.length,
          hasMore: endIndex < opportunities.length,
          limit
        },
        marketAnalysis: response.marketAnalysis,
        message: "Market opportunities loaded successfully"
      });
    } else {
      throw new Error('Failed to process market data');
    }
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch opportunities',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Opportunity Details Route
 */
app.get('/api/opportunities/:ideaId/plan', async (req, res) => {
  try {
    const { ideaId } = req.params;
    console.log(`📋 Fetching plan for opportunity: ${ideaId}`);

    // TODO: Implement opportunity plan generation
    const response = { success: false, error: 'Opportunity plan generation not yet implemented' };

    if (response.success) {
      // TODO: Track user view if authenticated
      res.json(response);
    } else {
      res.status(404).json({
        success: false,
        error: 'Opportunity plan not found',
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('Error fetching opportunity plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch opportunity plan',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Market Trends Route
 */
app.get('/api/trends', async (req, res) => {
  try {
    console.log('📈 Fetching market trends');

    // TODO: Implement market trends analysis
    const response = { success: false, error: 'Market trends analysis not yet implemented' };

    if (response.success) {
      res.json(response);
    } else {
      throw new Error(response.error || 'Failed to fetch market trends');
    }
  } catch (error) {
    console.error('Error fetching market trends:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch market trends',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Refresh Data Route
 */
app.post('/api/refresh', async (req, res) => {
  try {
    console.log('🔄 Manual refresh requested');

    const response = await dataProcessingService.processMarketData(true);

    if (response && response.startupIdeas) {
      res.json({
        success: true,
        message: 'Data refreshed successfully',
        opportunitiesCount: response.startupIdeas?.length || 0,
        timestamp: new Date().toISOString()
      });
    } else {
      throw new Error('Failed to refresh market data');
    }
  } catch (error) {
    console.error('Error refreshing data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to refresh data',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Error Handling Middleware
 */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    timestamp: new Date().toISOString()
  });
});

/**
 * 404 Handler
 */
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString()
  });
});

/**
 * Global Error Handler
 */
app.use(globalErrorHandler);

/**
 * Database Connection and Server Startup
 */
const startServer = async () => {
  try {
    console.log('🚀 Starting StartupScout Server...');
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);

    // Set up database event listeners
    setupEventListeners();

    // Connect to MongoDB
    await connectToDatabase(process.env.MONGODB_URI);

    // Initialize database with default data
    await initializeDatabase();

    // Run maintenance tasks
    if (process.env.NODE_ENV !== 'production') {
      await runMaintenance();
    }

    // Start the server
    const server = app.listen(PORT, () => {
      console.log('✅ Server started successfully');
      console.log(`🌐 Server running on http://localhost:${PORT}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      console.log(`💾 Database health: http://localhost:${PORT}/api/health/database`);
      console.log(`📊 Admin stats: http://localhost:${PORT}/api/admin/stats`);
    });

    // Graceful shutdown handling
    const gracefulShutdown = (signal) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
      
      server.close(async () => {
        console.log('🔒 HTTP server closed');
        
        try {
          // Close database connection
          await mongoose.connection.close();
          console.log('💾 Database connection closed');
          
          console.log('✅ Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force close after 30 seconds
      setTimeout(() => {
        console.error('⏰ Forceful shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();