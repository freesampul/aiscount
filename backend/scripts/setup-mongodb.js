#!/usr/bin/env node

/**
 * MongoDB Setup Script
 * 
 * This script helps set up MongoDB for the StartupScout application.
 * It can initialize the database, create indexes, and seed with sample data.
 * 
 * Usage:
 *   node scripts/setup-mongodb.js [options]
 * 
 * Options:
 *   --init      Initialize database with default admin user
 *   --seed      Add sample users for development
 *   --reset     Reset database (development only)
 *   --validate  Validate database schema and indexes
 *   --info      Show database information
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { connectToDatabase, disconnectFromDatabase } = require('../config/database');
const { 
  initializeDatabase, 
  seedDatabase, 
  resetDatabase, 
  validateDatabase, 
  getDatabaseInfo 
} = require('../utils/database');

/**
 * Parse command line arguments
 */
const args = process.argv.slice(2);
const options = {
  init: args.includes('--init'),
  seed: args.includes('--seed'),
  reset: args.includes('--reset'),
  validate: args.includes('--validate'),
  info: args.includes('--info'),
  help: args.includes('--help') || args.includes('-h')
};

/**
 * Display help information
 */
const showHelp = () => {
  console.log(`
📦 StartupScout MongoDB Setup Script

Usage: node scripts/setup-mongodb.js [options]

Options:
  --init      Initialize database with default admin user
  --seed      Add sample users for development testing
  --reset     Reset database (⚠️  WARNING: Deletes all data!)
  --validate  Validate database schema and indexes
  --info      Show detailed database information
  --help, -h  Show this help message

Examples:
  node scripts/setup-mongodb.js --init
  node scripts/setup-mongodb.js --init --seed
  node scripts/setup-mongodb.js --validate --info
  node scripts/setup-mongodb.js --reset --init --seed

Environment Variables Required:
  MONGODB_URI - MongoDB connection string
  
⚠️  Make sure MongoDB is running before executing this script!
  `);
};

/**
 * Validate environment configuration
 */
const validateEnvironment = () => {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI environment variable is required');
    console.error('📝 Please create a .env file based on .env.example');
    process.exit(1);
  }

  console.log('✅ Environment configuration validated');
  console.log(`🔗 MongoDB URI: ${process.env.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);
};

/**
 * Main setup function
 */
const runSetup = async () => {
  try {
    console.log('🚀 Starting MongoDB setup...\n');

    // Validate environment
    validateEnvironment();

    // Connect to database
    await connectToDatabase(process.env.MONGODB_URI);

    // Execute requested operations
    if (options.reset) {
      console.log('⚠️  WARNING: This will delete all data in the database!');
      console.log('⏳ Waiting 3 seconds... (Press Ctrl+C to cancel)');
      await new Promise(resolve => setTimeout(resolve, 3000));
      await resetDatabase();
      console.log('');
    }

    if (options.init) {
      await initializeDatabase();
      console.log('');
    }

    if (options.seed) {
      await seedDatabase();
      console.log('');
    }

    if (options.validate) {
      await validateDatabase();
      console.log('');
    }

    if (options.info) {
      console.log('📊 Database Information:');
      const info = await getDatabaseInfo();
      console.log(JSON.stringify(info, null, 2));
      console.log('');
    }

    console.log('✅ MongoDB setup completed successfully!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Troubleshooting tips:');
      console.error('   1. Make sure MongoDB is installed and running');
      console.error('   2. Check if MongoDB service is started:');
      console.error('      - macOS: brew services start mongodb-community');
      console.error('      - Linux: sudo systemctl start mongod');
      console.error('      - Windows: net start MongoDB');
      console.error('   3. Verify connection string in .env file');
    }
    
    process.exit(1);
  } finally {
    // Disconnect from database
    await disconnectFromDatabase();
  }
};

/**
 * Entry point
 */
const main = async () => {
  if (options.help || args.length === 0) {
    showHelp();
    return;
  }

  await runSetup();
};

// Run the script
main().catch(console.error);