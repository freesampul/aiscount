#!/usr/bin/env node

/**
 * Server Startup Script
 * 
 * Sets required environment variables and starts the MongoDB-integrated server
 */

// Set required environment variables
process.env.JWT_SECRET = process.env.JWT_SECRET || '172a375bbfc6f83e9820725a0f3d6561c453e9ba472c375f03f66364b6ae52be';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

console.log('🔑 JWT_SECRET configured:', !!process.env.JWT_SECRET);
console.log('⚙️  Starting server with all environment variables...');

// Start the server
require('./server-with-mongodb.js');