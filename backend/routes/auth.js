/**
 * Authentication Routes
 * 
 * JWT-based authentication system with comprehensive security features:
 * - User registration with email verification
 * - Secure login with password hashing
 * - Password reset functionality
 * - Token refresh mechanism
 * - Rate limiting and security logging
 * - Input validation and sanitization
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const validator = require('validator');

// Import models and middleware
const User = require('../models/User');
const { 
  generateTokens, 
  authenticateToken, 
  refreshTokenMiddleware,
  rateLimitAuth,
  securityLogger
} = require('../middleware/auth');

const router = express.Router();

// Apply security middleware to all auth routes
router.use(securityLogger);

/**
 * POST /api/auth/register
 * Register a new user account
 */
router.post('/register', rateLimitAuth(5, 15 * 60 * 1000), async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Input validation
    const errors = [];

    if (!email || !validator.isEmail(email)) {
      errors.push('Valid email address is required');
    }

    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!firstName || firstName.trim().length < 1) {
      errors.push('First name is required');
    }

    if (!lastName || lastName.trim().length < 1) {
      errors.push('Last name is required');
    }

    // Password complexity validation
    if (password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }

    if (errors.length > 0) {
      req.addAuthAttempt?.();
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors,
        code: 'VALIDATION_ERROR'
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      req.addAuthAttempt?.();
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists',
        code: 'USER_EXISTS'
      });
    }

    // Create new user
    const user = new User({
      email: email.toLowerCase().trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      emailVerificationToken: crypto.randomBytes(32).toString('hex'),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });

    await user.save();

    // Generate tokens
    const tokens = generateTokens(user);

    // Clear any auth attempts on successful registration
    req.clearAuthAttempts?.();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.getFullName(),
        isEmailVerified: user.isEmailVerified,
        plan: user.plan,
        createdAt: user.createdAt
      },
      tokens,
      requiresEmailVerification: true
    });

    console.log(`✅ New user registered: ${user.email} (${user._id})`);

  } catch (error) {
    console.error('Registration error:', error);
    
    req.addAuthAttempt?.();
    
    res.status(500).json({
      success: false,
      error: 'Registration failed',
      code: 'REGISTRATION_ERROR'
    });
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT tokens
 */
router.post('/login', rateLimitAuth(5, 15 * 60 * 1000), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      req.addAuthAttempt?.();
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
        code: 'MISSING_CREDENTIALS'
      });
    }

    if (!validator.isEmail(email)) {
      req.addAuthAttempt?.();
      return res.status(400).json({
        success: false,
        error: 'Valid email address is required',
        code: 'INVALID_EMAIL'
      });
    }

    // Find user with password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    
    if (!user) {
      req.addAuthAttempt?.();
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      req.addAuthAttempt?.();
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      req.addAuthAttempt?.();
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Update last login
    await user.updateLastLogin();

    // Generate tokens
    const tokens = generateTokens(user);

    // Clear any auth attempts on successful login
    req.clearAuthAttempts?.();

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.getFullName(),
        isEmailVerified: user.isEmailVerified,
        plan: user.plan,
        lastLoginAt: user.lastLoginAt,
        preferences: user.preferences
      },
      tokens
    });

    console.log(`✅ User logged in: ${user.email} (${user._id})`);

  } catch (error) {
    console.error('Login error:', error);
    
    req.addAuthAttempt?.();
    
    res.status(500).json({
      success: false,
      error: 'Login failed',
      code: 'LOGIN_ERROR'
    });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', refreshTokenMiddleware, async (req, res) => {
  try {
    const user = req.user;

    // Generate new tokens
    const tokens = generateTokens(user);

    res.json({
      success: true,
      message: 'Tokens refreshed successfully',
      tokens
    });

    console.log(`🔄 Tokens refreshed for user: ${user.email} (${user._id})`);

  } catch (error) {
    console.error('Token refresh error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Token refresh failed',
      code: 'REFRESH_ERROR'
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In a more sophisticated setup, you'd maintain a blacklist of tokens
    // For now, we'll just return success and rely on client-side token removal
    
    res.json({
      success: true,
      message: 'Logout successful'
    });

    console.log(`👋 User logged out: ${req.user.email} (${req.user._id})`);

  } catch (error) {
    console.error('Logout error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Logout failed',
      code: 'LOGOUT_ERROR'
    });
  }
});

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.getFullName(),
        avatar: user.avatar,
        isEmailVerified: user.isEmailVerified,
        plan: user.plan,
        preferences: user.preferences,
        stats: user.stats,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Failed to get user profile',
      code: 'PROFILE_ERROR'
    });
  }
});

/**
 * PUT /api/auth/profile
 * Update user profile
 */
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const { firstName, lastName, avatar } = req.body;

    // Input validation
    const errors = [];

    if (firstName !== undefined) {
      if (!firstName || firstName.trim().length < 1) {
        errors.push('First name cannot be empty');
      } else if (firstName.length > 50) {
        errors.push('First name cannot exceed 50 characters');
      }
    }

    if (lastName !== undefined) {
      if (!lastName || lastName.trim().length < 1) {
        errors.push('Last name cannot be empty');
      } else if (lastName.length > 50) {
        errors.push('Last name cannot exceed 50 characters');
      }
    }

    if (avatar !== undefined && avatar && !validator.isURL(avatar)) {
      errors.push('Avatar must be a valid URL');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors,
        code: 'VALIDATION_ERROR'
      });
    }

    // Update user
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName.trim();
    if (lastName !== undefined) updateData.lastName = lastName.trim();
    if (avatar !== undefined) updateData.avatar = avatar;

    const updatedUser = await User.findByIdAndUpdate(
      user._id, 
      updateData, 
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        fullName: updatedUser.getFullName(),
        avatar: updatedUser.avatar,
        isEmailVerified: updatedUser.isEmailVerified,
        plan: updatedUser.plan
      }
    });

    console.log(`📝 Profile updated for user: ${updatedUser.email} (${updatedUser._id})`);

  } catch (error) {
    console.error('Profile update error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Profile update failed',
      code: 'PROFILE_UPDATE_ERROR'
    });
  }
});

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password', rateLimitAuth(3, 15 * 60 * 1000), async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        error: 'Valid email address is required',
        code: 'INVALID_EMAIL'
      });
    }

    const user = await User.findByEmail(email);
    
    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link will be sent'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetExpires;
    await user.save();

    // TODO: Send email with reset link
    // For now, we'll log the reset token (remove in production!)
    console.log(`🔑 Password reset requested for: ${user.email}`);
    console.log(`🔗 Reset token: ${resetToken} (expires: ${resetExpires})`);

    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link will be sent',
      // TODO: Remove in production
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Password reset request failed',
      code: 'FORGOT_PASSWORD_ERROR'
    });
  }
});

/**
 * POST /api/auth/reset-password
 * Reset password using reset token
 */
router.post('/reset-password', rateLimitAuth(5, 15 * 60 * 1000), async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        error: 'Reset token and new password are required',
        code: 'MISSING_DATA'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 8 characters long',
        code: 'WEAK_PASSWORD'
      });
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        code: 'WEAK_PASSWORD'
      });
    }

    // Find user with valid reset token
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token',
        code: 'INVALID_TOKEN'
      });
    }

    // Update password and clear reset token
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successfully'
    });

    console.log(`🔒 Password reset completed for: ${user.email} (${user._id})`);

  } catch (error) {
    console.error('Reset password error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Password reset failed',
      code: 'RESET_PASSWORD_ERROR'
    });
  }
});

/**
 * POST /api/auth/change-password
 * Change password for authenticated user
 */
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Current password and new password are required',
        code: 'MISSING_PASSWORDS'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 8 characters long',
        code: 'WEAK_PASSWORD'
      });
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      return res.status(400).json({
        success: false,
        error: 'New password must contain at least one uppercase letter, one lowercase letter, and one number',
        code: 'WEAK_PASSWORD'
      });
    }

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');
    
    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    
    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect',
        code: 'INVALID_CURRENT_PASSWORD'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

    console.log(`🔒 Password changed for: ${user.email} (${user._id})`);

  } catch (error) {
    console.error('Change password error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Password change failed',
      code: 'CHANGE_PASSWORD_ERROR'
    });
  }
});

module.exports = router;