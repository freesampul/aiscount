/**
 * Startup Model Schema
 * 
 * Comprehensive startup tracking system for users to manage their business ventures.
 * Tracks everything from initial idea to funded company with detailed metrics,
 * team management, funding rounds, and business intelligence.
 * 
 * Features:
 * - Multi-stage startup lifecycle tracking
 * - Team member management with roles
 * - Funding round tracking and investor relations
 * - Business metrics and KPI monitoring
 * - AI-generated content and assets
 * - Competition analysis and market positioning
 * - Revenue tracking and financial projections
 */

const mongoose = require('mongoose');

/**
 * Team member schema for startup collaboration
 */
const teamMemberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Can invite non-users via email
  },
  
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  role: {
    type: String,
    required: true,
    enum: [
      'founder', 'co-founder', 'ceo', 'cto', 'cmo', 'cfo',
      'developer', 'designer', 'marketing', 'sales', 
      'advisor', 'mentor', 'consultant', 'intern'
    ]
  },
  
  equity: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  salary: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    isDeferred: {
      type: Boolean,
      default: false
    }
  },
  
  joinedAt: {
    type: Date,
    default: Date.now
  },
  
  status: {
    type: String,
    enum: ['active', 'inactive', 'left', 'invited'],
    default: 'active'
  },
  
  permissions: {
    canEdit: { type: Boolean, default: false },
    canInvite: { type: Boolean, default: false },
    canViewFinancials: { type: Boolean, default: false },
    canManageTeam: { type: Boolean, default: false }
  }
}, { timestamps: true });

/**
 * Funding round schema for investment tracking
 */
const fundingRoundSchema = new mongoose.Schema({
  roundType: {
    type: String,
    required: true,
    enum: [
      'pre-seed', 'seed', 'series-a', 'series-b', 'series-c', 
      'series-d', 'series-e', 'bridge', 'convertible', 'grant',
      'crowdfunding', 'revenue-based', 'debt', 'ipo'
    ]
  },
  
  amountRaised: {
    type: Number,
    required: true,
    min: 0
  },
  
  currency: {
    type: String,
    default: 'USD'
  },
  
  valuation: {
    pre: Number,
    post: Number
  },
  
  investors: [{
    name: String,
    type: {
      type: String,
      enum: ['angel', 'vc', 'corporate', 'government', 'crowdfunding', 'individual']
    },
    amount: Number,
    leadInvestor: { type: Boolean, default: false },
    boardSeat: { type: Boolean, default: false }
  }],
  
  roundDate: {
    type: Date,
    required: true
  },
  
  useOfFunds: [{
    category: {
      type: String,
      enum: ['product-development', 'marketing', 'hiring', 'operations', 'research', 'expansion', 'other']
    },
    percentage: Number,
    description: String
  }],
  
  terms: {
    liquidationPreference: String,
    antiDilution: String,
    boardComposition: String,
    votingRights: String,
    dragAlong: Boolean,
    tagAlong: Boolean
  }
}, { timestamps: true });

/**
 * Business metrics schema for KPI tracking
 */
const metricsSchema = new mongoose.Schema({
  period: {
    type: String,
    required: true,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly']
  },
  
  date: {
    type: Date,
    required: true
  },
  
  // Revenue Metrics
  revenue: {
    total: { type: Number, default: 0 },
    recurring: { type: Number, default: 0 },
    oneTime: { type: Number, default: 0 }
  },
  
  // Customer Metrics
  customers: {
    total: { type: Number, default: 0 },
    new: { type: Number, default: 0 },
    churned: { type: Number, default: 0 },
    active: { type: Number, default: 0 }
  },
  
  // Growth Metrics
  growth: {
    userGrowthRate: Number,
    revenueGrowthRate: Number,
    marketShare: Number
  },
  
  // Financial Metrics
  financials: {
    burn: Number,
    runway: Number, // months
    cashFlow: Number,
    expenses: Number,
    grossMargin: Number
  },
  
  // Product Metrics
  product: {
    dau: Number, // Daily Active Users
    mau: Number, // Monthly Active Users
    sessionDuration: Number, // minutes
    features: {
      mostUsed: [String],
      leastUsed: [String]
    }
  },
  
  // Marketing Metrics
  marketing: {
    cac: Number, // Customer Acquisition Cost
    ltv: Number, // Customer Lifetime Value
    conversionRate: Number,
    organicTraffic: Number,
    paidTraffic: Number
  }
}, { timestamps: true });

/**
 * AI-generated content schema for tracking business assets
 */
const aiContentSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      'pitch-deck', 'business-plan', 'marketing-copy', 'product-description',
      'social-media', 'email-template', 'press-release', 'job-description',
      'legal-document', 'financial-projection', 'logo', 'banner', 'mockup'
    ]
  },
  
  title: {
    type: String,
    required: true,
    trim: true
  },
  
  content: {
    text: String,
    imageUrl: String,
    fileUrl: String,
    data: mongoose.Schema.Types.Mixed // For structured data like financial projections
  },
  
  prompt: {
    type: String,
    required: true
  },
  
  model: {
    type: String,
    required: true // e.g., 'gpt-4', 'dall-e-3', 'midjourney'
  },
  
  tokensUsed: {
    type: Number,
    default: 0
  },
  
  generationCost: {
    type: Number,
    default: 0
  },
  
  version: {
    type: Number,
    default: 1
  },
  
  status: {
    type: String,
    enum: ['generating', 'completed', 'failed', 'archived'],
    default: 'generating'
  },
  
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    isUseful: Boolean
  }
}, { timestamps: true });

/**
 * Main Startup Schema
 */
const startupSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Startup name is required'],
    trim: true,
    maxlength: [100, 'Startup name cannot exceed 100 characters']
  },
  
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  
  tagline: {
    type: String,
    maxlength: [200, 'Tagline cannot exceed 200 characters'],
    trim: true
  },
  
  description: {
    type: String,
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
    trim: true
  },
  
  // Ownership
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Business Details
  industry: {
    type: String,
    required: true,
    enum: [
      'ai', 'fintech', 'healthcare', 'education', 'ecommerce', 
      'saas', 'mobile', 'web3', 'iot', 'cybersecurity', 
      'devtools', 'marketing', 'productivity', 'social', 'gaming',
      'food-tech', 'prop-tech', 'clean-tech', 'biotech', 'space-tech'
    ]
  },
  
  businessModel: {
    type: String,
    enum: [
      'b2b-saas', 'b2c-saas', 'marketplace', 'ecommerce',
      'subscription', 'freemium', 'advertising', 'transaction-fee',
      'consulting', 'licensing', 'hardware', 'hybrid'
    ]
  },
  
  stage: {
    type: String,
    required: true,
    enum: [
      'idea', 'prototype', 'mvp', 'beta', 'launched', 
      'growing', 'scaling', 'mature', 'pivot', 'acquired', 'closed'
    ],
    default: 'idea'
  },
  
  // Location
  location: {
    city: String,
    state: String,
    country: String,
    isRemote: { type: Boolean, default: false },
    headquarters: String
  },
  
  // URLs and Social
  website: {
    type: String,
    validate: {
      validator: function(url) {
        return !url || /^https?:\/\/.+/.test(url);
      },
      message: 'Website must be a valid URL'
    }
  },
  
  socialLinks: {
    twitter: String,
    linkedin: String,
    instagram: String,
    facebook: String,
    tiktok: String,
    youtube: String,
    github: String,
    productHunt: String
  },
  
  // Team Management
  team: [teamMemberSchema],
  
  // Funding Information
  fundingRounds: [fundingRoundSchema],
  
  totalFunding: {
    type: Number,
    default: 0
  },
  
  currentValuation: {
    type: Number,
    default: 0
  },
  
  // Business Metrics
  metrics: [metricsSchema],
  
  // AI-Generated Content
  aiGeneratedContent: [aiContentSchema],
  
  // Competition Analysis
  competitors: [{
    name: String,
    website: String,
    stage: String,
    funding: Number,
    strengths: [String],
    weaknesses: [String],
    marketPosition: String,
    notes: String
  }],
  
  // Goals and Milestones
  goals: [{
    title: String,
    description: String,
    targetDate: Date,
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed', 'cancelled'],
      default: 'not-started'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    category: {
      type: String,
      enum: ['product', 'revenue', 'team', 'funding', 'marketing', 'operations']
    },
    completedAt: Date
  }],
  
  // Legal and Compliance
  legal: {
    businessStructure: {
      type: String,
      enum: ['sole-proprietorship', 'partnership', 'llc', 'corporation', 'benefit-corp', 'other']
    },
    incorporationDate: Date,
    incorporationState: String,
    ein: String,
    patents: [{
      title: String,
      number: String,
      status: String,
      filedDate: Date
    }],
    trademarks: [{
      name: String,
      number: String,
      status: String,
      filedDate: Date
    }]
  },
  
  // Privacy and Sharing
  visibility: {
    type: String,
    enum: ['private', 'team', 'public'],
    default: 'private'
  },
  
  sharing: {
    allowTeamInvites: { type: Boolean, default: true },
    allowPublicProfile: { type: Boolean, default: false },
    allowAnalytics: { type: Boolean, default: true }
  },
  
  // Status and Metadata
  isActive: {
    type: Boolean,
    default: true
  },
  
  archivedAt: Date,
  
  tags: [String],
  
  // Analytics
  analytics: {
    profileViews: { type: Number, default: 0 },
    lastActivityAt: Date,
    contentGenerationCount: { type: Number, default: 0 },
    totalTokensUsed: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      
      // Hide sensitive information based on visibility
      if (ret.visibility === 'private') {
        delete ret.fundingRounds;
        delete ret.metrics;
        delete ret.legal;
      }
      
      return ret;
    }
  }
});

/**
 * Indexes for optimal query performance
 */
startupSchema.index({ owner: 1, createdAt: -1 });
startupSchema.index({ slug: 1 }, { unique: true });
startupSchema.index({ industry: 1, stage: 1 });
startupSchema.index({ 'team.email': 1 });
startupSchema.index({ visibility: 1, isActive: 1 });
startupSchema.index({ tags: 1 });

/**
 * Pre-save middleware to generate slug and update analytics
 */
startupSchema.pre('save', async function(next) {
  // Generate slug from name if not provided
  if (!this.slug && this.name) {
    const baseSlug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    
    let slug = baseSlug;
    let counter = 1;
    
    // Ensure slug uniqueness
    while (await this.constructor.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
  }
  
  // Update analytics
  this.analytics.lastActivityAt = new Date();
  
  // Calculate total funding
  if (this.fundingRounds && this.fundingRounds.length > 0) {
    this.totalFunding = this.fundingRounds.reduce((total, round) => total + round.amountRaised, 0);
  }
  
  next();
});

/**
 * Virtual for team size
 */
startupSchema.virtual('teamSize').get(function() {
  return this.team ? this.team.filter(member => member.status === 'active').length : 0;
});

/**
 * Virtual for current runway (months)
 */
startupSchema.virtual('currentRunway').get(function() {
  const latestMetrics = this.metrics && this.metrics.length > 0 
    ? this.metrics[this.metrics.length - 1] 
    : null;
  
  return latestMetrics?.financials?.runway || 0;
});

/**
 * Method to add team member
 * @param {Object} memberData - Team member data
 * @returns {Promise<void>}
 */
startupSchema.methods.addTeamMember = async function(memberData) {
  // Check if member already exists
  const existingMember = this.team.find(member => member.email === memberData.email);
  if (existingMember) {
    throw new Error('Team member with this email already exists');
  }
  
  this.team.push(memberData);
  await this.save();
};

/**
 * Method to remove team member
 * @param {string} email - Member email
 * @returns {Promise<void>}
 */
startupSchema.methods.removeTeamMember = async function(email) {
  this.team = this.team.filter(member => member.email !== email);
  await this.save();
};

/**
 * Method to add funding round
 * @param {Object} roundData - Funding round data
 * @returns {Promise<void>}
 */
startupSchema.methods.addFundingRound = async function(roundData) {
  this.fundingRounds.push(roundData);
  await this.save();
};

/**
 * Method to add AI-generated content
 * @param {Object} contentData - AI content data
 * @returns {Promise<void>}
 */
startupSchema.methods.addAIContent = async function(contentData) {
  this.aiGeneratedContent.push(contentData);
  this.analytics.contentGenerationCount += 1;
  this.analytics.totalTokensUsed += contentData.tokensUsed || 0;
  await this.save();
};

/**
 * Method to add business metrics
 * @param {Object} metricsData - Metrics data
 * @returns {Promise<void>}
 */
startupSchema.methods.addMetrics = async function(metricsData) {
  // Remove existing metrics for the same period and date
  this.metrics = this.metrics.filter(
    m => !(m.period === metricsData.period && 
           m.date.toDateString() === new Date(metricsData.date).toDateString())
  );
  
  this.metrics.push(metricsData);
  await this.save();
};

/**
 * Static method to find user's startups
 * @param {string} userId - User ID
 * @returns {Promise<Array>} User's startups
 */
startupSchema.statics.findByOwner = function(userId) {
  return this.find({ owner: userId, isActive: true }).sort({ createdAt: -1 });
};

/**
 * Static method to get startup statistics
 * @returns {Promise<Object>} Platform statistics
 */
startupSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalStartups: { $sum: 1 },
        activeStartups: { $sum: { $cond: ['$isActive', 1, 0] } },
        totalFunding: { $sum: '$totalFunding' },
        averageTeamSize: { $avg: { $size: '$team' } }
      }
    }
  ]);

  const stageStats = await this.aggregate([
    { $group: { _id: '$stage', count: { $sum: 1 } } }
  ]);

  const industryStats = await this.aggregate([
    { $group: { _id: '$industry', count: { $sum: 1 } } }
  ]);

  return {
    ...stats[0] || {
      totalStartups: 0,
      activeStartups: 0,
      totalFunding: 0,
      averageTeamSize: 0
    },
    byStage: stageStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    byIndustry: industryStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {})
  };
};

module.exports = mongoose.model('Startup', startupSchema);