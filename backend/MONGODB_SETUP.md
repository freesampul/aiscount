# MongoDB Setup Guide for StartupScout

This guide will help you set up MongoDB for the StartupScout application with comprehensive instructions for different environments.

## 🚀 Quick Start

### 1. Install MongoDB

#### macOS (using Homebrew)
```bash
# Install MongoDB Community Edition
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community

# Verify installation
mongosh --version
```

#### Ubuntu/Debian
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify installation
mongosh --version
```

#### Windows
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the setup wizard
3. Install MongoDB as a Windows Service
4. Start MongoDB service from Services panel or run:
   ```cmd
   net start MongoDB
   ```

### 2. Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env file and update the MongoDB URI
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/startupscout

# For MongoDB Atlas (cloud):
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/startupscout
```

### 3. Initialize Database

```bash
# Install dependencies (if not already done)
npm install

# Initialize database with default admin user
node scripts/setup-mongodb.js --init

# Or initialize and add sample data for development
node scripts/setup-mongodb.js --init --seed
```

## 📋 Setup Script Options

The setup script provides several options for database management:

### Initialize Database
Creates the default admin user and sets up initial configuration:
```bash
node scripts/setup-mongodb.js --init
```

**Default Admin Credentials:**
- Email: `admin@startupscout.com`
- Password: `AdminPassword123!`
- ⚠️ **Change these credentials in production!**

### Seed Sample Data
Adds sample users for development and testing:
```bash
node scripts/setup-mongodb.js --seed
```

**Sample Users Created:**
- `john.doe@example.com` - Password: `SamplePass123!`
- `jane.smith@example.com` - Password: `SamplePass123!`
- `developer@example.com` - Password: `DevPass123!`

### Validate Database
Checks database schema, indexes, and document validation:
```bash
node scripts/setup-mongodb.js --validate
```

### Show Database Information
Displays detailed database statistics and collection information:
```bash
node scripts/setup-mongodb.js --info
```

### Reset Database (Development Only)
⚠️ **WARNING: This deletes all data!**
```bash
node scripts/setup-mongodb.js --reset
```

### Combine Operations
You can combine multiple operations in a single command:
```bash
# Reset, initialize, and seed database
node scripts/setup-mongodb.js --reset --init --seed

# Validate and show info
node scripts/setup-mongodb.js --validate --info
```

## 🔧 MongoDB Configuration

### Connection Options

The application uses optimized connection settings for production:

```javascript
{
  maxPoolSize: 10,              // Maximum connections in pool
  serverSelectionTimeoutMS: 5000, // Server selection timeout
  socketTimeoutMS: 45000,       // Socket timeout
  bufferMaxEntries: 0,          // Disable mongoose buffering
  retryWrites: true,            // Retry writes on errors
  w: 'majority'                 // Write concern
}
```

### Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Configurable API rate limiting
- **Input Validation**: Comprehensive data validation
- **Security Headers**: Helmet.js security middleware

## 🌐 MongoDB Atlas Setup (Cloud)

For production or cloud development, you can use MongoDB Atlas:

### 1. Create Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new project

### 2. Create Cluster
1. Build a new cluster (free tier available)
2. Choose your cloud provider and region
3. Create cluster (takes 1-3 minutes)

### 3. Configure Access
1. **Database Access**: Create database user with read/write permissions
2. **Network Access**: Add your IP address (or 0.0.0.0/0 for development)
3. **Connect**: Get connection string from "Connect" button

### 4. Update Environment
```bash
# Update .env file with Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/startupscout?retryWrites=true&w=majority
```

## 🔍 Troubleshooting

### Common Issues

#### Connection Refused
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solutions:**
- Ensure MongoDB service is running
- Check if MongoDB is listening on correct port
- Verify firewall settings

#### Authentication Failed
```
Error: Authentication failed
```
**Solutions:**
- Check username/password in connection string
- Verify database user permissions
- Ensure user exists in correct database

#### Timeout Errors
```
Error: Server selection timed out
```
**Solutions:**
- Check network connectivity
- Verify MongoDB Atlas IP whitelist
- Increase serverSelectionTimeoutMS in configuration

### Verification Commands

```bash
# Check if MongoDB is running
ps aux | grep mongod

# Connect to local MongoDB
mongosh

# Show databases
show dbs

# Use StartupScout database
use startupscout

# Show collections
show collections

# Count users
db.users.countDocuments()
```

## 📊 Database Schema

### User Collection
- **Authentication**: Email, password (hashed), verification status
- **Profile**: First name, last name, avatar
- **Preferences**: Industries, difficulty levels, notifications
- **Usage**: Analysis history, saved opportunities, statistics
- **Security**: Password reset tokens, email verification

### Indexes
- `email_1`: Unique index on email field
- `createdAt_-1`: Index on creation date
- `preferences.industries_1`: Index on industry preferences

## 🔐 Security Best Practices

### Production Checklist
- [ ] Change default admin password
- [ ] Use strong JWT secret (32+ characters)
- [ ] Enable MongoDB authentication
- [ ] Configure proper network access rules
- [ ] Use HTTPS in production
- [ ] Implement proper backup strategy
- [ ] Monitor database performance
- [ ] Set up log rotation
- [ ] Enable audit logging (Atlas/Enterprise)

### Environment Variables
```bash
# Generate secure JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Use in .env file
JWT_SECRET=your_generated_secure_secret_here
```

## 📈 Monitoring and Maintenance

### Health Checks
```bash
# Database health endpoint
curl http://localhost:3001/api/health/database

# General health check
curl http://localhost:3001/api/health

# Admin statistics
curl http://localhost:3001/api/admin/stats
```

### Maintenance Tasks
The application automatically runs maintenance tasks:
- Clean up expired password reset tokens
- Clean up expired email verification tokens
- Update usage statistics
- Monitor connection health

### Manual Maintenance
```bash
# Run maintenance manually
node scripts/setup-mongodb.js --validate --info
```

---

## 🆘 Need Help?

If you encounter issues:

1. **Check the logs** for detailed error messages
2. **Verify environment variables** in `.env` file
3. **Test MongoDB connection** using `mongosh`
4. **Check firewall/network settings**
5. **Review MongoDB Atlas network access** (if using cloud)

For additional support, check the [MongoDB Documentation](https://docs.mongodb.com/) or create an issue in the project repository.