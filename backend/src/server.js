const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import configurations
const { testConnection, disconnectDatabase } = require('./config/database');
const { checkEthNetwork, checkSolanaNetwork } = require('./config/blockchain');
const { logger } = require('./utils/logger.util');
const { RATE_LIMITS } = require('./config/constants');
const PlatformVaultService = require('./services/platformVault.service');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler.middleware');

// Import routes
const routes = require('./routes');
const path = require('path');

// Initialize Express app
const app = express();

// Trust proxy (for deployment behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: RATE_LIMITS.WINDOW_MS,
  max: RATE_LIMITS.MAX_REQUESTS,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'NFT Marketplace API',
    version: process.env.API_VERSION || 'v1',
    documentation: '/api/v1/health',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use(`/api/${process.env.API_VERSION || 'v1'}`, routes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize server
const startServer = async () => {
  try {
    console.log('🚀 Starting NFT Marketplace Backend...\n');

    // Test database connection
    console.log('📊 Connecting to database...');
    await testConnection();

    // Check blockchain connections
    console.log('\n🔗 Checking blockchain connections...');
    await checkEthNetwork();
    await checkSolanaNetwork();

    // Initialize platform vault
    console.log('\n🏦 Initializing platform vault...');
    const vaultInfo = await PlatformVaultService.initializeVault();
    console.log(`✅ Platform vault initialized:`);
    console.log(`   ETH Address: ${vaultInfo.ethAddress}`);
    console.log(`   Solana Address: ${vaultInfo.solanaAddress}`);

    // Start server
    app.listen(PORT, () => {
      console.log('\n' + '='.repeat(50));
      console.log(`✅ Server running in ${NODE_ENV} mode`);
      console.log(`🌐 Listening on port ${PORT}`);
      console.log(`📡 API endpoint: http://localhost:${PORT}/api/v1`);
      console.log(`🏥 Health check: http://localhost:${PORT}/api/v1/health`);
      console.log('='.repeat(50) + '\n');
      
      logger.info('Server started successfully', {
        port: PORT,
        environment: NODE_ENV,
      });
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    logger.error('Server startup error', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection', { error: err.message, stack: err.stack });
  console.error('❌ Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', { error: err.message, stack: err.stack });
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  console.log('\n👋 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  console.log('\n👋 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;