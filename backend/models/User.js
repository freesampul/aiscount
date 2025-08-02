/**
 * User Model Schema
 * 
 * Comprehensive user model for the StartupScout platform with:
 * - Secure authentication (bcrypt password hashing)
 * - User preferences and customization
 * - Analysis history tracking
 * - Saved opportunities management
 * - Profile information and settings
 * 
 * Security Features:
 * - Password complexity validation
 * - Email validation and uniqueness
 * - Password reset token management
 * - Account verification system
 * - Secure password hashing with bcrypt
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

/**
 * User preferences schema for customizing the experience
 */
const userPreferencesSchema = new mongoose.Schema({
  // Industry preferences for filtering opportunities
  industries: {
    type: [String],
    enum: [
      'ai', 'fintech', 'healthcare', 'education', 'ecommerce', 
      'saas', 'mobile', 'web3', 'iot', 'cybersecurity', 
      'devtools', 'marketing', 'productivity', 'social', 'gaming'
    ],
    default: []
  },

  // Difficulty level preferences
  difficultyLevels: {
    type: [String],
    enum: ['easy', 'medium', 'hard'],
    default: ['easy', 'medium', 'hard']
  },

  // Market size range preferences (in billions)
  marketSizeRange: {
    min: {
      type: Number,
      default: 0,
      min: 0
    },
    max: {
      type: Number,
      default: 1000,
      min: 0
    }
  },

  // AI capabilities of interest
  aiCapabilities: {
    type: [String],
    enum: [
      'natural language processing', 'computer vision', 'machine learning',
      'deep learning', 'speech recognition', 'recommendation systems',
      'predictive analytics', 'automation', 'chatbots', 'image recognition'
    ],
    default: []
  },

  // Notification preferences
  notifications: {
    newOpportunities: {
      type: Boolean,
      default: true
    },
    weeklyDigest: {
      type: Boolean,
      default: true
    },
    marketTrends: {
      type: Boolean,
      default: false
    },
    analysisComplete: {
      type: Boolean,
      default: true
    }
  },

  // Display preferences
  dashboard: {
    itemsPerPage: {
      type: Number,
      default: 12,
      min: 6,
      max: 50
    },
    defaultSort: {
      type: String,
      enum: ['score', 'timeToMarket', 'difficulty', 'createdAt'],
      default: 'score'
    },
    showDifficulty: {
      type: Boolean,
      default: true
    },
    showMarketSize: {
      type: Boolean,
      default: true
    }
  }
}, { _id: false });

/**
 * Analysis history schema for tracking user's idea evaluations
 */
const analysisHistorySchema = new mongoose.Schema({
  ideaTitle: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000
  },
  
  // AI analysis results
  analysis: {
    viabilityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    marketOpportunity: {
      size: String,
      growth: String,
      timing: String,
      competition: String
    },
    technicalFeasibility: {
      complexity: String,
      timeEstimate: String,
      resources: String
    },
    riskAssessment: {
      level: String,
      factors: [String],
      mitigation: [String]
    },
    recommendations: [String],
    similarOpportunities: [String]
  },

  // Analysis metadata
  analysisDate: {
    type: Date,
    default: Date.now
  },
  
  isBookmarked: {
    type: Boolean,
    default: false
  },
  
  tags: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

/**
 * Main User Schema
 */
const userSchema = new mongoose.Schema({
  // Basic Authentication Information
  email: {
    type: String,
    required: [true, 'Email address is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: validator.isEmail,
      message: 'Please provide a valid email address'
    }
  },

  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    validate: {
      validator: function(password) {
        // Password must contain at least one uppercase, one lowercase, one number
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password);
      },
      message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    },
    select: false // Don't include password in queries by default
  },

  // Profile Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },

  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },

  avatar: {
    type: String,
    validate: {
      validator: function(url) {
        return !url || validator.isURL(url);
      },
      message: 'Avatar must be a valid URL'
    }
  },

  // User Preferences
  preferences: {
    type: userPreferencesSchema,
    default: () => ({})
  },

  // Business Profile
  businessProfile: {
    // Entrepreneurial Background
    experience: {
      type: String,
      enum: ['first-time', 'serial-entrepreneur', 'experienced', 'corporate-background'],
      default: 'first-time'
    },
    
    // Current Role
    currentRole: {
      type: String,
      enum: [
        'founder', 'co-founder', 'ceo', 'cto', 'cmo', 'employee', 
        'consultant', 'investor', 'student', 'researcher', 'other'
      ]
    },
    
    // Industry Expertise
    industries: [{
      name: String,
      experienceLevel: {
        type: String,
        enum: ['beginner', 'intermediate', 'expert']
      },
      yearsOfExperience: Number
    }],
    
    // Skills and Competencies
    skills: {
      technical: [String],
      business: [String],
      marketing: [String],
      finance: [String],
      leadership: [String]
    },
    
    // Business Goals
    goals: {
      primary: {
        type: String,
        enum: [
          'build-startup', 'find-co-founder', 'validate-idea', 
          'raise-funding', 'scale-business', 'exit-strategy', 'learn'
        ]
      },
      
      timeline: {
        type: String,
        enum: ['3-months', '6-months', '1-year', '2-years', '5-years', 'no-timeline']
      },
      
      fundingGoal: {
        amount: Number,
        currency: { type: String, default: 'USD' },
        stage: String
      },
      
      revenueTarget: {
        amount: Number,
        currency: { type: String, default: 'USD' },
        timeframe: String
      }
    },
    
    // Network and Resources
    network: {
      hasCoFounder: Boolean,
      hasMentor: Boolean,
      hasInvestorConnections: Boolean,
      isPartOfIncubator: Boolean,
      incubatorName: String
    },
    
    // Location and Availability
    location: {
      city: String,
      state: String,
      country: String,
      timezone: String,
      willingToRelocate: Boolean
    },
    
    availability: {
      hoursPerWeek: Number,
      workingStyle: {
        type: String,
        enum: ['full-time', 'part-time', 'evenings-weekends', 'flexible']
      },
      remotePreference: {
        type: String,
        enum: ['remote-only', 'hybrid', 'in-person', 'no-preference']
      }
    },
    
    // Investment Profile
    investment: {
      canInvest: Boolean,
      investmentRange: {
        min: Number,
        max: Number,
        currency: { type: String, default: 'USD' }
      },
      interestedInInvesting: Boolean,
      accreditedInvestor: Boolean
    }
  },

  // Saved Opportunities (references to opportunity IDs)
  savedOpportunities: [{
    opportunityId: {
      type: String,
      required: true
    },
    savedAt: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      maxlength: 1000
    }
  }],

  // Startup References
  startups: [{
    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Startup'
    },
    role: {
      type: String,
      enum: ['owner', 'co-founder', 'team-member', 'advisor', 'investor']
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],

  // Subscription Reference
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  },

  // Analysis History
  analysisHistory: [analysisHistorySchema],

  // Account Verification
  isEmailVerified: {
    type: Boolean,
    default: false
  },

  emailVerificationToken: {
    type: String,
    select: false
  },

  emailVerificationExpires: {
    type: Date,
    select: false
  },

  // Password Reset
  passwordResetToken: {
    type: String,
    select: false
  },

  passwordResetExpires: {
    type: Date,
    select: false
  },

  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },

  lastLoginAt: {
    type: Date
  },

  loginCount: {
    type: Number,
    default: 0
  },

  // Subscription/Plan Information (for future premium features)
  plan: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    default: 'free'
  },

  planExpiresAt: {
    type: Date
  },

  // Usage Statistics
  stats: {
    opportunitiesViewed: {
      type: Number,
      default: 0
    },
    ideasAnalyzed: {
      type: Number,
      default: 0
    },
    savedCount: {
      type: Number,
      default: 0
    },
    startupsCreated: {
      type: Number,
      default: 0
    },
    aiContentGenerated: {
      type: Number,
      default: 0
    },
    totalTokensUsed: {
      type: Number,
      default: 0
    },
    imagesGenerated: {
      type: Number,
      default: 0
    },
    pitchDecksCreated: {
      type: Number,
      default: 0
    },
    businessPlansCreated: {
      type: Number,
      default: 0
    }
  },

  // Activity Tracking
  activity: {
    lastLoginAt: Date,
    lastActiveAt: Date,
    loginStreak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 }
    },
    sessionsThisMonth: { type: Number, default: 0 },
    averageSessionDuration: { type: Number, default: 0 }, // in minutes
    
    // Feature Usage Patterns
    mostUsedFeatures: [String],
    preferredGenerationTypes: [String],
    peakUsageHours: [Number] // Hours of day (0-23)
  },

  // Achievements and Milestones
  achievements: [{
    type: {
      type: String,
      enum: [
        'first-startup', 'first-funding', 'first-team-member', 
        'power-user', 'content-creator', 'early-adopter',
        'referral-champion', 'feedback-provider'
      ]
    },
    unlockedAt: {
      type: Date,
      default: Date.now
    },
    description: String
  }],

  // Onboarding and Setup
  onboarding: {
    completed: {
      type: Boolean,
      default: false
    },
    
    steps: {
      profileSetup: { type: Boolean, default: false },
      businessProfileSetup: { type: Boolean, default: false },
      firstStartupCreated: { type: Boolean, default: false },
      firstContentGenerated: { type: Boolean, default: false },
      teamInviteSent: { type: Boolean, default: false }
    },
    
    completedAt: Date,
    
    skippedSteps: [String],
    
    source: String // How they found the platform
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      // Remove sensitive fields from JSON output
      delete ret.password;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.emailVerificationToken;
      delete ret.emailVerificationExpires;
      delete ret.__v;
      return ret;
    }
  }
});

/**
 * Indexes for optimal query performance
 */
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLoginAt: -1 });
userSchema.index({ 'preferences.industries': 1 });
userSchema.index({ plan: 1 });

/**
 * Pre-save middleware to hash passwords
 */
userSchema.pre('save', async function(next) {
  // Only hash password if it's modified or new
  if (!this.isModified('password')) return next();

  try {
    // Hash password with bcrypt (salt rounds: 12 for good security)
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Method to compare password for authentication
 * @param {string} candidatePassword - Password to compare
 * @returns {Promise<boolean>} True if password matches
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) {
    throw new Error('Password not available for comparison');
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Method to get user's full name
 * @returns {string} Full name
 */
userSchema.methods.getFullName = function() {
  return `${this.firstName} ${this.lastName}`.trim();
};

/**
 * Method to add opportunity to saved list
 * @param {string} opportunityId - ID of opportunity to save
 * @param {string} notes - Optional notes about the opportunity
 * @returns {Promise<void>}
 */
userSchema.methods.saveOpportunity = async function(opportunityId, notes = '') {
  // Check if already saved
  const existingIndex = this.savedOpportunities.findIndex(
    saved => saved.opportunityId === opportunityId
  );

  if (existingIndex === -1) {
    this.savedOpportunities.push({
      opportunityId,
      notes,
      savedAt: new Date()
    });
    this.stats.savedCount += 1;
    await this.save();
  }
};

/**
 * Method to remove opportunity from saved list
 * @param {string} opportunityId - ID of opportunity to remove
 * @returns {Promise<void>}
 */
userSchema.methods.unsaveOpportunity = async function(opportunityId) {
  const initialLength = this.savedOpportunities.length;
  this.savedOpportunities = this.savedOpportunities.filter(
    saved => saved.opportunityId !== opportunityId
  );

  if (this.savedOpportunities.length < initialLength) {
    this.stats.savedCount = Math.max(0, this.stats.savedCount - 1);
    await this.save();
  }
};

/**
 * Method to add analysis to history
 * @param {Object} analysisData - Analysis data to add
 * @returns {Promise<void>}
 */
userSchema.methods.addAnalysis = async function(analysisData) {
  this.analysisHistory.push(analysisData);
  this.stats.ideasAnalyzed += 1;
  
  // Keep only last 50 analyses to prevent document from growing too large
  if (this.analysisHistory.length > 50) {
    this.analysisHistory = this.analysisHistory.slice(-50);
  }
  
  await this.save();
};

/**
 * Method to add startup reference to user
 * @param {string} startupId - Startup ID
 * @param {string} role - User's role in the startup
 * @returns {Promise<void>}
 */
userSchema.methods.addStartup = async function(startupId, role = 'owner') {
  // Check if startup already exists
  const existingStartup = this.startups.find(s => s.startup.toString() === startupId.toString());
  if (existingStartup) {
    existingStartup.role = role;
    existingStartup.isActive = true;
  } else {
    this.startups.push({
      startup: startupId,
      role,
      joinedAt: new Date(),
      isActive: true
    });
    
    if (role === 'owner') {
      this.stats.startupsCreated += 1;
      
      // Check for first startup achievement
      if (this.stats.startupsCreated === 1) {
        await this.addAchievement('first-startup', 'Created your first startup project');
      }
    }
  }
  
  await this.save();
};

/**
 * Method to remove startup reference
 * @param {string} startupId - Startup ID
 * @returns {Promise<void>}
 */
userSchema.methods.removeStartup = async function(startupId) {
  this.startups = this.startups.filter(s => s.startup.toString() !== startupId.toString());
  await this.save();
};

/**
 * Method to update business profile
 * @param {Object} profileData - Business profile data
 * @returns {Promise<void>}
 */
userSchema.methods.updateBusinessProfile = async function(profileData) {
  this.businessProfile = {
    ...this.businessProfile,
    ...profileData
  };
  
  // Mark business profile setup as complete
  if (!this.onboarding.steps.businessProfileSetup) {
    this.onboarding.steps.businessProfileSetup = true;
    await this.checkOnboardingCompletion();
  }
  
  await this.save();
};

/**
 * Method to track AI content generation
 * @param {string} type - Type of content generated
 * @param {number} tokensUsed - Number of tokens used
 * @returns {Promise<void>}
 */
userSchema.methods.trackContentGeneration = async function(type, tokensUsed = 0) {
  this.stats.aiContentGenerated += 1;
  this.stats.totalTokensUsed += tokensUsed;
  
  // Track specific content types
  if (type === 'image') {
    this.stats.imagesGenerated += 1;
  } else if (type === 'pitch-deck') {
    this.stats.pitchDecksCreated += 1;
  } else if (type === 'business-plan') {
    this.stats.businessPlansCreated += 1;
  }
  
  // Update activity tracking
  if (!this.activity.preferredGenerationTypes.includes(type)) {
    this.activity.preferredGenerationTypes.push(type);
  }
  
  // Mark first content generation
  if (!this.onboarding.steps.firstContentGenerated) {
    this.onboarding.steps.firstContentGenerated = true;
    await this.checkOnboardingCompletion();
  }
  
  // Check for content creator achievement
  if (this.stats.aiContentGenerated >= 25) {
    await this.addAchievement('content-creator', 'Generated 25+ AI-powered content pieces');
  }
  
  await this.save();
};

/**
 * Method to add achievement
 * @param {string} type - Achievement type
 * @param {string} description - Achievement description
 * @returns {Promise<void>}
 */
userSchema.methods.addAchievement = async function(type, description) {
  // Check if achievement already exists
  const existingAchievement = this.achievements.find(a => a.type === type);
  if (existingAchievement) return;
  
  this.achievements.push({
    type,
    description,
    unlockedAt: new Date()
  });
  
  await this.save();
};

/**
 * Method to check and update onboarding completion
 * @returns {Promise<void>}
 */
userSchema.methods.checkOnboardingCompletion = async function() {
  const steps = this.onboarding.steps;
  const isCompleted = steps.profileSetup && 
                     steps.businessProfileSetup && 
                     steps.firstStartupCreated && 
                     steps.firstContentGenerated;
  
  if (isCompleted && !this.onboarding.completed) {
    this.onboarding.completed = true;
    this.onboarding.completedAt = new Date();
    await this.addAchievement('early-adopter', 'Completed the full onboarding process');
  }
};

/**
 * Method to update activity tracking
 * @param {string} feature - Feature used
 * @param {number} sessionDuration - Session duration in minutes
 * @returns {Promise<void>}
 */
userSchema.methods.updateActivity = async function(feature, sessionDuration = 0) {
  const now = new Date();
  const currentHour = now.getHours();
  
  this.activity.lastActiveAt = now;
  
  // Track most used features
  if (!this.activity.mostUsedFeatures.includes(feature)) {
    this.activity.mostUsedFeatures.push(feature);
  }
  
  // Track peak usage hours
  if (!this.activity.peakUsageHours.includes(currentHour)) {
    this.activity.peakUsageHours.push(currentHour);
  }
  
  // Update session tracking
  if (sessionDuration > 0) {
    const currentAvg = this.activity.averageSessionDuration || 0;
    const sessionCount = this.activity.sessionsThisMonth || 1;
    this.activity.averageSessionDuration = 
      (currentAvg * (sessionCount - 1) + sessionDuration) / sessionCount;
  }
  
  await this.save();
};

/**
 * Method to update last login
 * @returns {Promise<void>}
 */
userSchema.methods.updateLastLogin = async function() {
  this.lastLoginAt = new Date();
  this.loginCount += 1;
  await this.save();
};

/**
 * Static method to find user by email (case insensitive)
 * @param {string} email - Email to search for
 * @returns {Promise<User|null>} User document or null
 */
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

/**
 * Static method to get user statistics
 * @returns {Promise<Object>} Platform statistics
 */
userSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
        verifiedUsers: { $sum: { $cond: ['$isEmailVerified', 1, 0] } },
        totalAnalyses: { $sum: '$stats.ideasAnalyzed' },
        totalSaved: { $sum: '$stats.savedCount' }
      }
    }
  ]);

  return stats[0] || {
    totalUsers: 0,
    activeUsers: 0,
    verifiedUsers: 0,
    totalAnalyses: 0,
    totalSaved: 0
  };
};

module.exports = mongoose.model('User', userSchema);