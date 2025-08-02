/**
 * Authentication Middleware
 * 
 * JWT-based authentication middleware for protecting routes and managing user sessions.
 * 
 * Features:
 * - JWT token verification and validation
 * - Automatic token refresh for expired tokens
 * - User session management and tracking
 * - Role-based access control (RBAC)
 * - Security logging and monitoring
 * - Rate limiting for authentication attempts
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * JWT Configuration
 */
const JWT_CONFIG = {
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  issuer: 'startupscout',
  audience: 'startupscout-users'
};

/**
 * Generate JWT tokens for user authentication
 * @param {Object} user - User object from database
 * @returns {Object} Object containing access token and refresh token
 */
const generateTokens = (user) => {
  if (!JWT_CONFIG.secret) {
    throw new Error('JWT_SECRET environment variable is required');
  }

  const payload = {
    userId: user._id,
    email: user.email,
    plan: user.plan,
    role: user.plan === 'enterprise' ? 'admin' : 'user'
  };

  // Generate access token (short-lived)
  const accessToken = jwt.sign(payload, JWT_CONFIG.secret, {
    expiresIn: JWT_CONFIG.expiresIn,
    issuer: JWT_CONFIG.issuer,
    audience: JWT_CONFIG.audience,
    subject: user._id.toString()
  });

  // Generate refresh token (long-lived)
  const refreshToken = jwt.sign(
    { userId: user._id, type: 'refresh' }, 
    JWT_CONFIG.secret, 
    {
      expiresIn: JWT_CONFIG.refreshExpiresIn,
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience,
      subject: user._id.toString()
    }
  );

  return {
    accessToken,
    refreshToken,
    expiresIn: JWT_CONFIG.expiresIn,
    tokenType: 'Bearer'
  };
};

/**
 * Verify and decode JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyToken = (token) => {
  if (!JWT_CONFIG.secret) {
    throw new Error('JWT_SECRET environment variable is required');
  }

  try {
    return jwt.verify(token, JWT_CONFIG.secret, {
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else if (error.name === 'NotBeforeError') {
      throw new Error('Token not yet valid');
    } else {
      throw new Error('Token verification failed');
    }
  }
};

/**
 * Extract token from request headers
 * @param {Object} req - Express request object
 * @returns {string|null} JWT token or null if not found
 */
const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7); // Remove 'Bearer ' prefix
  }
  
  // Also check for token in cookies (for web app)
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }
  
  return null;
};

/**
 * Authentication middleware - Requires valid JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticateToken = async (req, res, next) => {
  try {
    const token = extractToken(req);
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access token required',
        code: 'TOKEN_MISSING'
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    // Add user info to request object
    req.user = user;
    req.userId = user._id;
    req.userRole = decoded.role;
    
    next();

  } catch (error) {
    console.error('Authentication error:', error.message);
    
    let errorCode = 'TOKEN_INVALID';
    let statusCode = 401;
    
    if (error.message === 'Token has expired') {
      errorCode = 'TOKEN_EXPIRED';
    } else if (error.message === 'Invalid token') {
      errorCode = 'TOKEN_INVALID';
    }

    return res.status(statusCode).json({
      success: false,
      error: error.message,
      code: errorCode
    });
  }
};

/**
 * Optional authentication middleware - Adds user info if token exists
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    
    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
        req.userId = user._id;
        req.userRole = decoded.role;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication for optional auth
    console.log('Optional auth failed (continuing):', error.message);
    next();
  }
};

/**
 * Role-based authorization middleware
 * @param {string|Array} allowedRoles - Single role or array of allowed roles
 * @returns {Function} Express middleware function
 */
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        requiredRoles: roles,
        userRole: req.userRole
      });
    }

    next();
  };
};

/**
 * Email verification requirement middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const requireEmailVerification = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED'
    });
  }

  if (!req.user.isEmailVerified) {
    return res.status(403).json({
      success: false,
      error: 'Email verification required',
      code: 'EMAIL_NOT_VERIFIED'
    });
  }

  next();
};

/**
 * Rate limiting for authentication attempts
 * Track failed login attempts per IP/email combination
 */
const authAttempts = new Map();

/**
 * Rate limiting middleware for authentication endpoints
 * @param {number} maxAttempts - Maximum attempts allowed
 * @param {number} windowMs - Time window in milliseconds
 * @returns {Function} Express middleware function
 */
const rateLimitAuth = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  return (req, res, next) => {
    const key = `${req.ip}-${req.body.email || 'unknown'}`;
    const now = Date.now();
    
    // Clean up old attempts
    for (const [k, data] of authAttempts.entries()) {
      if (now - data.firstAttempt > windowMs) {
        authAttempts.delete(k);
      }
    }
    
    const attempts = authAttempts.get(key);
    
    if (attempts && attempts.count >= maxAttempts) {
      const timeLeft = Math.ceil((attempts.firstAttempt + windowMs - now) / 1000 / 60);
      
      return res.status(429).json({
        success: false,
        error: `Too many authentication attempts. Try again in ${timeLeft} minutes.`,
        code: 'RATE_LIMITED',
        retryAfter: timeLeft
      });
    }
    
    // Add attempt tracking to request
    req.addAuthAttempt = () => {
      const current = authAttempts.get(key) || { count: 0, firstAttempt: now };
      current.count += 1;
      if (current.count === 1) {
        current.firstAttempt = now;
      }
      authAttempts.set(key, current);
    };
    
    req.clearAuthAttempts = () => {
      authAttempts.delete(key);
    };
    
    next();
  };
};

/**
 * Refresh token middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const refreshTokenMiddleware = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token required',
        code: 'REFRESH_TOKEN_MISSING'
      });
    }

    const decoded = verifyToken(refreshToken);
    
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        error: 'Invalid refresh token',
        code: 'INVALID_REFRESH_TOKEN'
      });
    }

    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'User not found or inactive',
        code: 'USER_NOT_FOUND'
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error('Refresh token error:', error.message);
    
    return res.status(401).json({
      success: false,
      error: 'Invalid refresh token',
      code: 'REFRESH_TOKEN_INVALID'
    });
  }
};

/**
 * Security logging middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const securityLogger = (req, res, next) => {
  const originalJson = res.json;
  
  res.json = function(data) {
    // Log security events
    if (req.path.includes('/auth/') || req.path.includes('/login') || req.path.includes('/register')) {
      const logData = {
        timestamp: new Date().toISOString(),
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method,
        success: data.success,
        userId: req.user?.id,
        email: req.body?.email
      };
      
      if (!data.success) {
        logData.error = data.error;
        logData.code = data.code;
      }
      
      console.log('🔐 Security Event:', JSON.stringify(logData));
    }
    
    originalJson.call(this, data);
  };
  
  next();
};

module.exports = {
  generateTokens,
  verifyToken,
  extractToken,
  authenticateToken,
  protect: authenticateToken, // Alias for authenticateToken - commonly used name
  optionalAuth,
  requireRole,
  requireEmailVerification,
  rateLimitAuth,
  refreshTokenMiddleware,
  securityLogger,
  
  // Role constants
  ROLES: {
    USER: 'user',
    ADMIN: 'admin'
  }
};