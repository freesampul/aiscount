/**
 * Database Utilities
 * 
 * Helper functions for database operations, initialization, and maintenance.
 * Provides utilities for seeding data, running migrations, and database health checks.
 */

const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * Initialize database with default data
 * Creates default admin user and sets up initial configuration
 * @returns {Promise<void>}
 */
const initializeDatabase = async () => {
  try {
    console.log('🔧 Initializing database...');

    // Check if database is already initialized
    const userCount = await User.countDocuments();
    
    if (userCount > 0) {
      console.log(`✅ Database already initialized with ${userCount} users`);
      return;
    }

    console.log('📝 Creating default admin user...');
    
    // Create default admin user (you should change these credentials)
    const adminUser = new User({
      email: 'admin@startupscout.com',
      password: 'AdminPassword123!',
      firstName: 'Admin',
      lastName: 'User',
      isEmailVerified: true,
      plan: 'enterprise',
      preferences: {
        industries: ['ai', 'saas', 'fintech'],
        difficultyLevels: ['easy', 'medium', 'hard'],
        notifications: {
          newOpportunities: true,
          weeklyDigest: true,
          marketTrends: true,
          analysisComplete: true
        }
      }
    });

    await adminUser.save();
    console.log('✅ Default admin user created successfully');
    console.log('📧 Admin email: admin@startupscout.com');
    console.log('🔑 Admin password: AdminPassword123!');
    console.log('⚠️  Please change the admin password in production!');

    console.log('✅ Database initialization completed');

  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
};

/**
 * Clean up test data and reset database
 * WARNING: This will delete all data! Use only for development/testing
 * @returns {Promise<void>}
 */
const resetDatabase = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Database reset is not allowed in production environment');
  }

  try {
    console.log('🗑️  Resetting database...');
    
    // Drop all collections
    const collections = await mongoose.connection.db.collections();
    
    for (const collection of collections) {
      await collection.drop();
      console.log(`🗑️  Dropped collection: ${collection.collectionName}`);
    }

    console.log('✅ Database reset completed');

  } catch (error) {
    console.error('❌ Database reset failed:', error.message);
    throw error;
  }
};

/**
 * Seed database with sample data for development
 * @returns {Promise<void>}
 */
const seedDatabase = async () => {
  try {
    console.log('🌱 Seeding database with sample data...');

    // Create sample users for development
    const sampleUsers = [
      {
        email: 'john.doe@example.com',
        password: 'SamplePass123!',
        firstName: 'John',
        lastName: 'Doe',
        isEmailVerified: true,
        preferences: {
          industries: ['ai', 'healthcare'],
          difficultyLevels: ['easy', 'medium'],
        }
      },
      {
        email: 'jane.smith@example.com',
        password: 'SamplePass123!',
        firstName: 'Jane',
        lastName: 'Smith',
        isEmailVerified: true,
        preferences: {
          industries: ['fintech', 'ecommerce'],
          difficultyLevels: ['medium', 'hard'],
        }
      },
      {
        email: 'developer@example.com',
        password: 'DevPass123!',
        firstName: 'Alex',
        lastName: 'Developer',
        isEmailVerified: true,
        preferences: {
          industries: ['devtools', 'saas'],
          difficultyLevels: ['hard'],
        }
      }
    ];

    // Check if sample users already exist
    for (const userData of sampleUsers) {
      const existingUser = await User.findByEmail(userData.email);
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Created sample user: ${userData.email}`);
      } else {
        console.log(`⏭️  Sample user already exists: ${userData.email}`);
      }
    }

    console.log('✅ Database seeding completed');

  } catch (error) {
    console.error('❌ Database seeding failed:', error.message);
    throw error;
  }
};

/**
 * Run database maintenance tasks
 * @returns {Promise<void>}
 */
const runMaintenance = async () => {
  try {
    console.log('🔧 Running database maintenance...');

    // Clean up expired password reset tokens
    const expiredResetTokens = await User.updateMany(
      { passwordResetExpires: { $lt: new Date() } },
      { 
        $unset: { 
          passwordResetToken: 1, 
          passwordResetExpires: 1 
        } 
      }
    );

    if (expiredResetTokens.modifiedCount > 0) {
      console.log(`🧹 Cleaned up ${expiredResetTokens.modifiedCount} expired password reset tokens`);
    }

    // Clean up expired email verification tokens
    const expiredVerificationTokens = await User.updateMany(
      { emailVerificationExpires: { $lt: new Date() } },
      { 
        $unset: { 
          emailVerificationToken: 1, 
          emailVerificationExpires: 1 
        } 
      }
    );

    if (expiredVerificationTokens.modifiedCount > 0) {
      console.log(`🧹 Cleaned up ${expiredVerificationTokens.modifiedCount} expired verification tokens`);
    }

    // Update database statistics
    const stats = await User.getStats();
    console.log('📊 Current database statistics:', stats);

    console.log('✅ Database maintenance completed');

  } catch (error) {
    console.error('❌ Database maintenance failed:', error.message);
    throw error;
  }
};

/**
 * Validate database schema and indexes
 * @returns {Promise<void>}
 */
const validateDatabase = async () => {
  try {
    console.log('🔍 Validating database schema...');

    // Check if required indexes exist
    const userIndexes = await User.collection.getIndexes();
    const requiredIndexes = ['email_1'];
    
    for (const requiredIndex of requiredIndexes) {
      if (!userIndexes[requiredIndex]) {
        console.warn(`⚠️  Missing required index: ${requiredIndex}`);
      } else {
        console.log(`✅ Index exists: ${requiredIndex}`);
      }
    }

    // Validate sample documents
    const sampleUser = await User.findOne();
    if (sampleUser) {
      await sampleUser.validate();
      console.log('✅ Document validation passed');
    }

    console.log('✅ Database validation completed');

  } catch (error) {
    console.error('❌ Database validation failed:', error.message);
    throw error;
  }
};

/**
 * Get detailed database information
 * @returns {Promise<Object>} Database information
 */
const getDatabaseInfo = async () => {
  try {
    const db = mongoose.connection.db;
    const admin = db.admin();
    
    // Get database stats
    const dbStats = await db.stats();
    
    // Get server status (if permissions allow)
    let serverStatus = null;
    try {
      serverStatus = await admin.serverStatus();
    } catch (error) {
      console.log('ℹ️  Server status not available (insufficient permissions)');
    }

    // Get collection information
    const collections = await db.listCollections().toArray();
    
    const collectionStats = {};
    for (const collection of collections) {
      try {
        const stats = await db.collection(collection.name).stats();
        collectionStats[collection.name] = {
          documents: stats.count,
          size: stats.size,
          averageObjectSize: stats.avgObjSize,
          indexes: stats.nindexes
        };
      } catch (error) {
        collectionStats[collection.name] = { error: error.message };
      }
    }

    return {
      database: {
        name: dbStats.db,
        collections: dbStats.collections,
        documents: dbStats.objects,
        dataSize: dbStats.dataSize,
        storageSize: dbStats.storageSize,
        indexes: dbStats.indexes,
        indexSize: dbStats.indexSize
      },
      server: serverStatus ? {
        version: serverStatus.version,
        uptime: serverStatus.uptime,
        connections: serverStatus.connections
      } : null,
      collections: collectionStats,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ Failed to get database info:', error.message);
    throw error;
  }
};

module.exports = {
  initializeDatabase,
  resetDatabase,
  seedDatabase,
  runMaintenance,
  validateDatabase,
  getDatabaseInfo
};