/**
 * MongoDB Database Configuration
 * 
 * This module handles MongoDB connection setup with proper error handling,
 * connection pooling, and production-ready configurations.
 * 
 * Features:
 * - Connection retry logic with exponential backoff
 * - Proper error handling and logging
 * - Connection pool optimization
 * - Health check functionality
 * - Graceful shutdown handling
 */

const mongoose = require('mongoose');

/**
 * Database connection configuration options
 * Optimized for production use with proper connection pooling
 */
const connectionOptions = {
  // Connection Pool Settings
  maxPoolSize: 10,          // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000,  // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000,   // Close sockets after 45 seconds of inactivity
  family: 4,                // Use IPv4, skip trying IPv6
  
  // Buffer Settings
  bufferCommands: false,    // Disable mongoose buffering for this connection
  
  // Monitoring
  heartbeatFrequencyMS: 10000,  // Heartbeat every 10 seconds
  
  // Additional Settings
  retryWrites: true,        // Retry writes on transient errors
  w: 'majority',           // Write concern - wait for majority acknowledgment
};

/**
 * Connection retry configuration
 */
const RETRY_CONFIG = {
  maxRetries: 5,
  baseDelay: 1000,  // Start with 1 second delay
  maxDelay: 30000,  // Cap at 30 seconds
};

/**
 * Current connection state
 */
let isConnected = false;
let connectionAttempts = 0;

/**
 * Calculate retry delay with exponential backoff
 * @param {number} attempt - Current attempt number
 * @returns {number} Delay in milliseconds
 */
const calculateRetryDelay = (attempt) => {
  const delay = RETRY_CONFIG.baseDelay * Math.pow(2, attempt - 1);
  return Math.min(delay, RETRY_CONFIG.maxDelay);
};

/**
 * Connect to MongoDB with retry logic
 * @param {string} mongoUri - MongoDB connection string
 * @returns {Promise<void>}
 */
const connectToDatabase = async (mongoUri) => {
  if (isConnected) {
    console.log('✅ Database already connected');
    return;
  }

  if (!mongoUri) {
    throw new Error('❌ MongoDB URI is required. Please set MONGODB_URI in your .env file');
  }

  connectionAttempts++;
  
  try {
    console.log(`🔄 Attempting to connect to MongoDB (attempt ${connectionAttempts}/${RETRY_CONFIG.maxRetries})`);
    
    await mongoose.connect(mongoUri, connectionOptions);
    
    isConnected = true;
    connectionAttempts = 0; // Reset counter on successful connection
    
    console.log('✅ Successfully connected to MongoDB');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}:${mongoose.connection.port}`);
    
  } catch (error) {
    console.error(`❌ MongoDB connection attempt ${connectionAttempts} failed:`, error.message);
    
    if (connectionAttempts < RETRY_CONFIG.maxRetries) {
      const delay = calculateRetryDelay(connectionAttempts);
      console.log(`⏳ Retrying connection in ${delay / 1000} seconds...`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      return connectToDatabase(mongoUri);
    } else {
      console.error('💀 Maximum connection attempts reached. Database connection failed.');
      throw new Error(`Failed to connect to MongoDB after ${RETRY_CONFIG.maxRetries} attempts: ${error.message}`);
    }
  }
};

/**
 * Disconnect from MongoDB gracefully
 * @returns {Promise<void>}
 */
const disconnectFromDatabase = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      isConnected = false;
      console.log('✅ Successfully disconnected from MongoDB');
    }
  } catch (error) {
    console.error('❌ Error disconnecting from MongoDB:', error.message);
    throw error;
  }
};

/**
 * Get current database connection status
 * @returns {Object} Connection status information
 */
const getDatabaseStatus = () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  return {
    isConnected: state === 1,
    state: states[state] || 'unknown',
    host: mongoose.connection.host,
    port: mongoose.connection.port,
    name: mongoose.connection.name,
    collections: Object.keys(mongoose.connection.collections).length
  };
};

/**
 * Health check for database connection
 * @returns {Promise<Object>} Health status
 */
const healthCheck = async () => {
  try {
    const status = getDatabaseStatus();
    
    if (!status.isConnected) {
      throw new Error('Database not connected');
    }

    // Perform a simple ping to verify connection
    await mongoose.connection.db.admin().ping();
    
    return {
      status: 'healthy',
      connected: true,
      ...status,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      connected: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Set up database event listeners for monitoring
 */
const setupEventListeners = () => {
  const db = mongoose.connection;

  // Connection successful
  db.on('connected', () => {
    console.log('🔗 Mongoose connected to MongoDB');
    isConnected = true;
  });

  // Connection error
  db.on('error', (error) => {
    console.error('❌ MongoDB connection error:', error.message);
    isConnected = false;
  });

  // Connection disconnected
  db.on('disconnected', () => {
    console.log('🔌 Mongoose disconnected from MongoDB');
    isConnected = false;
  });

  // Connection reconnected
  db.on('reconnected', () => {
    console.log('🔄 Mongoose reconnected to MongoDB');
    isConnected = true;
  });

  // If Node process ends, close mongoose connection
  process.on('SIGINT', async () => {
    console.log('\n🛑 Received SIGINT. Closing MongoDB connection...');
    await disconnectFromDatabase();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\n🛑 Received SIGTERM. Closing MongoDB connection...');
    await disconnectFromDatabase();
    process.exit(0);
  });
};

module.exports = {
  connectToDatabase,
  disconnectFromDatabase,
  getDatabaseStatus,
  healthCheck,
  setupEventListeners,
  
  // Getters for connection state
  get isConnected() {
    return isConnected;
  },
  
  get connection() {
    return mongoose.connection;
  }
};