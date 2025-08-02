/**
 * Subscription Model Schema
 * 
 * Comprehensive subscription and billing system for premium features.
 * Supports multiple pricing tiers, usage-based billing, feature limits,
 * and detailed usage analytics for business intelligence.
 * 
 * Features:
 * - Flexible subscription plans (free, pro, enterprise)
 * - Usage-based billing and limits
 * - Feature access control
 * - Payment history and billing cycles
 * - Usage analytics and overages
 * - Team and organization support
 */

const mongoose = require('mongoose');

/**
 * Feature usage schema for tracking consumption
 */
const featureUsageSchema = new mongoose.Schema({
  feature: {
    type: String,
    required: true,
    enum: [
      'startup-projects', 'team-members', 'ai-content-generation',
      'text-tokens', 'image-generation', 'pitch-deck-creation',
      'business-plan-generation', 'financial-projections',
      'market-analysis', 'competitor-tracking', 'analytics-dashboard',
      'api-calls', 'data-export', 'custom-branding', 'priority-support'
    ]
  },
  
  used: {
    type: Number,
    default: 0,
    min: 0
  },
  
  limit: {
    type: Number,
    default: -1 // -1 means unlimited
  },
  
  resetPeriod: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly', 'never'],
    default: 'monthly'
  },
  
  lastReset: {
    type: Date,
    default: Date.now
  },
  
  overageAllowed: {
    type: Boolean,
    default: false
  },
  
  overageRate: {
    type: Number,
    default: 0 // Cost per unit over limit
  }
}, { _id: false });

/**
 * Payment history schema for billing records
 */
const paymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  currency: {
    type: String,
    default: 'USD',
    uppercase: true
  },
  
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'debit-card', 'paypal', 'bank-transfer', 'crypto', 'invoice'],
    required: true
  },
  
  paymentProvider: {
    type: String,
    enum: ['stripe', 'paypal', 'square', 'manual'],
    required: true
  },
  
  transactionId: {
    type: String,
    required: true
  },
  
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'disputed'],
    default: 'pending'
  },
  
  billingPeriod: {
    start: Date,
    end: Date
  },
  
  description: String,
  
  invoice: {
    number: String,
    url: String,
    downloadUrl: String
  }
}, { timestamps: true });

/**
 * Main Subscription Schema
 */
const subscriptionSchema = new mongoose.Schema({
  // User Reference
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Plan Information
  plan: {
    type: String,
    required: true,
    enum: ['free', 'starter', 'pro', 'enterprise', 'custom'],
    default: 'free'
  },
  
  planDisplayName: {
    type: String,
    required: true
  },
  
  billing: {
    cycle: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly', 'lifetime', 'usage-based'],
      default: 'monthly'
    },
    
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    
    currency: {
      type: String,
      default: 'USD',
      uppercase: true
    },
    
    nextBillingDate: Date,
    
    lastBillingDate: Date,
    
    isAutoRenew: {
      type: Boolean,
      default: true
    }
  },
  
  // Subscription Status
  status: {
    type: String,
    enum: [
      'active', 'trialing', 'past_due', 'canceled', 'unpaid', 
      'paused', 'expired', 'churned', 'upgraded', 'downgraded'
    ],
    default: 'active'
  },
  
  // Trial Information
  trial: {
    isActive: {
      type: Boolean,
      default: false
    },
    
    startDate: Date,
    
    endDate: Date,
    
    daysRemaining: {
      type: Number,
      default: 0
    }
  },
  
  // Feature Usage and Limits
  features: [featureUsageSchema],
  
  // Payment History
  payments: [paymentSchema],
  
  // Subscription Dates
  startDate: {
    type: Date,
    default: Date.now
  },
  
  endDate: Date,
  
  canceledAt: Date,
  
  pausedAt: Date,
  
  // Cancellation Information
  cancellation: {
    reason: {
      type: String,
      enum: [
        'too-expensive', 'not-using', 'missing-features', 
        'poor-support', 'competitor', 'other'
      ]
    },
    
    feedback: String,
    
    scheduledFor: Date, // For end-of-period cancellations
    
    refundRequested: {
      type: Boolean,
      default: false
    }
  },
  
  // Organization/Team Features
  organization: {
    name: String,
    
    seats: {
      total: {
        type: Number,
        default: 1
      },
      
      used: {
        type: Number,
        default: 1
      }
    },
    
    members: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      
      email: String,
      
      role: {
        type: String,
        enum: ['owner', 'admin', 'member', 'viewer'],
        default: 'member'
      },
      
      joinedAt: {
        type: Date,
        default: Date.now
      },
      
      status: {
        type: String,
        enum: ['active', 'inactive', 'invited'],
        default: 'invited'
      }
    }]
  },
  
  // Usage Analytics
  analytics: {
    totalUsage: {
      textTokens: { type: Number, default: 0 },
      imageGenerations: { type: Number, default: 0 },
      apiCalls: { type: Number, default: 0 },
      startupProjects: { type: Number, default: 0 }
    },
    
    monthlyUsage: [{
      month: Date,
      textTokens: Number,
      imageGenerations: Number,
      apiCalls: Number,
      overageCharges: Number
    }],
    
    peakUsagePeriod: String,
    
    averageMonthlySpend: Number,
    
    lifetimeValue: {
      type: Number,
      default: 0
    }
  },
  
  // Billing Address
  billingAddress: {
    name: String,
    company: String,
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    taxId: String
  },
  
  // Payment Method
  paymentMethod: {
    type: {
      type: String,
      enum: ['credit-card', 'debit-card', 'paypal', 'bank-account']
    },
    
    last4: String,
    
    brand: String, // visa, mastercard, etc.
    
    expiryMonth: Number,
    
    expiryYear: Number,
    
    isDefault: {
      type: Boolean,
      default: true
    },
    
    providerId: String // Stripe customer ID, PayPal ID, etc.
  },
  
  // Discounts and Coupons
  discount: {
    code: String,
    
    type: {
      type: String,
      enum: ['percentage', 'fixed-amount', 'free-trial']
    },
    
    value: Number,
    
    description: String,
    
    validUntil: Date,
    
    appliedAt: Date
  },
  
  // Referral Program
  referral: {
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    
    referralCode: String,
    
    credited: {
      type: Boolean,
      default: false
    },
    
    creditAmount: Number
  },
  
  // Metadata
  metadata: {
    source: String, // Where the subscription came from
    campaignId: String,
    affiliateId: String,
    notes: String
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      delete ret.paymentMethod.providerId; // Hide sensitive payment info
      return ret;
    }
  }
});

/**
 * Indexes for optimal query performance
 */
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ plan: 1, status: 1 });
subscriptionSchema.index({ 'billing.nextBillingDate': 1 });
subscriptionSchema.index({ status: 1, 'billing.nextBillingDate': 1 });
subscriptionSchema.index({ 'trial.endDate': 1 });

/**
 * Virtual for days remaining in trial
 */
subscriptionSchema.virtual('trialDaysRemaining').get(function() {
  if (!this.trial.isActive || !this.trial.endDate) return 0;
  
  const now = new Date();
  const endDate = new Date(this.trial.endDate);
  const diffTime = endDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
});

/**
 * Virtual for subscription health status
 */
subscriptionSchema.virtual('healthStatus').get(function() {
  if (this.status === 'active') return 'healthy';
  if (this.status === 'trialing') return 'trial';
  if (this.status === 'past_due') return 'warning';
  if (['canceled', 'expired', 'unpaid'].includes(this.status)) return 'critical';
  return 'unknown';
});

/**
 * Method to check if user can use a feature
 * @param {string} featureName - Name of the feature
 * @param {number} requestedAmount - Amount to use (default 1)
 * @returns {Object} Usage check result
 */
subscriptionSchema.methods.canUseFeature = function(featureName, requestedAmount = 1) {
  const feature = this.features.find(f => f.feature === featureName);
  
  if (!feature) {
    return { allowed: false, reason: 'Feature not available in current plan' };
  }
  
  if (feature.limit === -1) {
    return { allowed: true, reason: 'Unlimited usage' };
  }
  
  if (feature.used + requestedAmount <= feature.limit) {
    return { 
      allowed: true, 
      remaining: feature.limit - feature.used - requestedAmount 
    };
  }
  
  if (feature.overageAllowed) {
    const overageAmount = (feature.used + requestedAmount) - feature.limit;
    const overageCost = overageAmount * feature.overageRate;
    
    return {
      allowed: true,
      overage: true,
      overageAmount,
      overageCost,
      remaining: 0
    };
  }
  
  return {
    allowed: false,
    reason: 'Feature limit exceeded',
    used: feature.used,
    limit: feature.limit,
    requested: requestedAmount
  };
};

/**
 * Method to consume feature usage
 * @param {string} featureName - Name of the feature
 * @param {number} amount - Amount to consume
 * @returns {Promise<Object>} Usage result
 */
subscriptionSchema.methods.consumeFeature = async function(featureName, amount = 1) {
  const usageCheck = this.canUseFeature(featureName, amount);
  
  if (!usageCheck.allowed) {
    throw new Error(usageCheck.reason);
  }
  
  const feature = this.features.find(f => f.feature === featureName);
  feature.used += amount;
  
  // Update analytics
  if (featureName === 'text-tokens') {
    this.analytics.totalUsage.textTokens += amount;
  } else if (featureName === 'image-generation') {
    this.analytics.totalUsage.imageGenerations += amount;
  } else if (featureName === 'api-calls') {
    this.analytics.totalUsage.apiCalls += amount;
  }
  
  await this.save();
  
  return {
    consumed: amount,
    remaining: feature.limit === -1 ? -1 : Math.max(0, feature.limit - feature.used),
    overage: usageCheck.overage || false,
    overageCost: usageCheck.overageCost || 0
  };
};

/**
 * Method to reset feature usage based on reset period
 * @returns {Promise<void>}
 */
subscriptionSchema.methods.resetFeatureUsage = async function() {
  const now = new Date();
  
  this.features.forEach(feature => {
    let shouldReset = false;
    
    switch (feature.resetPeriod) {
      case 'daily':
        shouldReset = now.getDate() !== feature.lastReset.getDate();
        break;
      case 'weekly':
        const weeksDiff = Math.floor((now - feature.lastReset) / (7 * 24 * 60 * 60 * 1000));
        shouldReset = weeksDiff >= 1;
        break;
      case 'monthly':
        shouldReset = now.getMonth() !== feature.lastReset.getMonth() || 
                     now.getFullYear() !== feature.lastReset.getFullYear();
        break;
      case 'yearly':
        shouldReset = now.getFullYear() !== feature.lastReset.getFullYear();
        break;
    }
    
    if (shouldReset) {
      feature.used = 0;
      feature.lastReset = now;
    }
  });
  
  await this.save();
};

/**
 * Method to add payment record
 * @param {Object} paymentData - Payment information
 * @returns {Promise<void>}
 */
subscriptionSchema.methods.addPayment = async function(paymentData) {
  this.payments.push(paymentData);
  
  if (paymentData.status === 'completed') {
    this.analytics.lifetimeValue += paymentData.amount;
    this.billing.lastBillingDate = new Date();
    
    // Calculate next billing date
    if (this.billing.cycle === 'monthly') {
      this.billing.nextBillingDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    } else if (this.billing.cycle === 'yearly') {
      this.billing.nextBillingDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    }
  }
  
  await this.save();
};

/**
 * Method to cancel subscription
 * @param {Object} cancellationData - Cancellation information
 * @returns {Promise<void>}
 */
subscriptionSchema.methods.cancel = async function(cancellationData = {}) {
  this.status = 'canceled';
  this.canceledAt = new Date();
  this.cancellation = {
    ...this.cancellation,
    ...cancellationData
  };
  
  await this.save();
};

/**
 * Static method to get plan features configuration
 * @param {string} planName - Plan name
 * @returns {Array} Feature configuration
 */
subscriptionSchema.statics.getPlanFeatures = function(planName) {
  const planConfigs = {
    free: [
      { feature: 'startup-projects', limit: 1 },
      { feature: 'team-members', limit: 2 },
      { feature: 'ai-content-generation', limit: 5 },
      { feature: 'text-tokens', limit: 10000 },
      { feature: 'image-generation', limit: 2 }
    ],
    starter: [
      { feature: 'startup-projects', limit: 3 },
      { feature: 'team-members', limit: 5 },
      { feature: 'ai-content-generation', limit: 25 },
      { feature: 'text-tokens', limit: 100000 },
      { feature: 'image-generation', limit: 20 },
      { feature: 'pitch-deck-creation', limit: 3 }
    ],
    pro: [
      { feature: 'startup-projects', limit: 10 },
      { feature: 'team-members', limit: 15 },
      { feature: 'ai-content-generation', limit: 100 },
      { feature: 'text-tokens', limit: 500000 },
      { feature: 'image-generation', limit: 100 },
      { feature: 'pitch-deck-creation', limit: -1 },
      { feature: 'business-plan-generation', limit: 10 },
      { feature: 'financial-projections', limit: -1 },
      { feature: 'analytics-dashboard', limit: -1 }
    ],
    enterprise: [
      { feature: 'startup-projects', limit: -1 },
      { feature: 'team-members', limit: -1 },
      { feature: 'ai-content-generation', limit: -1 },
      { feature: 'text-tokens', limit: -1 },
      { feature: 'image-generation', limit: -1 },
      { feature: 'pitch-deck-creation', limit: -1 },
      { feature: 'business-plan-generation', limit: -1 },
      { feature: 'financial-projections', limit: -1 },
      { feature: 'market-analysis', limit: -1 },
      { feature: 'competitor-tracking', limit: -1 },
      { feature: 'analytics-dashboard', limit: -1 },
      { feature: 'api-calls', limit: -1 },
      { feature: 'data-export', limit: -1 },
      { feature: 'custom-branding', limit: -1 },
      { feature: 'priority-support', limit: -1 }
    ]
  };
  
  return planConfigs[planName] || planConfigs.free;
};

/**
 * Static method to get subscription statistics
 * @returns {Promise<Object>} Subscription statistics
 */
subscriptionSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalSubscriptions: { $sum: 1 },
        activeSubscriptions: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
        totalRevenue: { $sum: '$analytics.lifetimeValue' },
        averageLifetimeValue: { $avg: '$analytics.lifetimeValue' }
      }
    }
  ]);

  const planStats = await this.aggregate([
    { $group: { _id: '$plan', count: { $sum: 1 }, revenue: { $sum: '$analytics.lifetimeValue' } } }
  ]);

  return {
    ...stats[0] || {
      totalSubscriptions: 0,
      activeSubscriptions: 0,
      totalRevenue: 0,
      averageLifetimeValue: 0
    },
    byPlan: planStats.reduce((acc, item) => {
      acc[item._id] = { count: item.count, revenue: item.revenue };
      return acc;
    }, {})
  };
};

module.exports = mongoose.model('Subscription', subscriptionSchema);