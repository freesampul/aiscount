/**
 * MongoDB Connection Test
 * 
 * Simple test script to verify MongoDB connection and basic operations
 */

require('dotenv').config();
const { connectToDatabase, disconnectFromDatabase, healthCheck } = require('./config/database');
const User = require('./models/User');

const testMongoDB = async () => {
  try {
    console.log('🧪 Testing MongoDB Connection...\n');

    // Test 1: Connect to database
    console.log('1️⃣ Testing database connection...');
    await connectToDatabase(process.env.MONGODB_URI);
    console.log('✅ Database connection successful\n');

    // Test 2: Health check
    console.log('2️⃣ Testing database health check...');
    const health = await healthCheck();
    console.log('✅ Health check result:', health.status);
    console.log(`📊 Collections: ${health.collections || 0}\n`);

    // Test 3: User model validation
    console.log('3️⃣ Testing User model validation...');
    const testUser = new User({
      email: 'test@example.com',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User'
    });

    // Validate without saving
    await testUser.validate();
    console.log('✅ User model validation passed\n');

    // Test 4: Database operations (if you want to test saving)
    console.log('4️⃣ Testing database operations...');
    const userCount = await User.countDocuments();
    console.log(`📊 Current users in database: ${userCount}`);
    console.log('✅ Database operations working\n');

    // Test 5: User stats
    console.log('5️⃣ Testing user statistics...');
    const stats = await User.getStats();
    console.log('📈 User statistics:', stats);
    console.log('✅ Statistics working\n');

    console.log('🎉 All MongoDB tests passed successfully!');

  } catch (error) {
    console.error('❌ MongoDB test failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 MongoDB is not running. Please start MongoDB:');
      console.error('   macOS: brew services start mongodb-community');
      console.error('   Linux: sudo systemctl start mongod');
      console.error('   Windows: net start MongoDB');
    }
    
    process.exit(1);
  } finally {
    await disconnectFromDatabase();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the test
testMongoDB();