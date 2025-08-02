/**
 * Payment Routes
 * 
 * Handles Stripe payment processing, subscriptions, and billing
 */

const express = require('express');
const router = express.Router();
const stripeService = require('../services/stripeService');
const { protect } = require('../middleware/auth');
// const { asyncHandler } = require('../middleware/errorHandler'); // Removed - using try/catch instead
const User = require('../models/User');
const Subscription = require('../models/Subscription');

/**
 * @route   POST /api/payments/create-payment-intent  
 * @desc    Create payment intent for one-time payments
 * @access  Private
 */
router.post('/create-payment-intent', async (req, res) => {
  try {
    if (!stripeService.isConfigured()) {
    return res.status(503).json({
      success: false,
      error: 'Payment processing is not configured',
      code: 'STRIPE_NOT_CONFIGURED'
    });
  }

  const { amount, currency = 'usd', metadata = {} } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Valid amount is required'
    });
  }

  // Get or create Stripe customer
  const customer = await stripeService.createOrGetCustomer(req.user);

  // Create payment intent
  const paymentIntent = await stripeService.createPaymentIntent(
    amount,
    currency,
    customer.id,
    {
      userId: req.user._id.toString(),
      ...metadata
    }
  );

  res.json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id
  });
  } catch (error) {
    console.error('Payment intent error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create payment intent'
    });
  }
});

/**
 * @route   POST /api/payments/create-subscription
 * @desc    Create subscription for premium plans
 * @access  Private
 */
router.post('/create-subscription', protect, async (req, res) => {
  try {
    if (!stripeService.isConfigured()) {
    return res.status(503).json({
      success: false,
      error: 'Payment processing is not configured. Please contact support.',
      code: 'STRIPE_NOT_CONFIGURED'
    });
  }

  const { priceId } = req.body;

  if (!priceId) {
    return res.status(400).json({
      success: false,
      error: 'Price ID is required'
    });
  }

  // Validate price ID
  const validPriceIds = [
    process.env.STRIPE_PRO_PRICE_ID,
    process.env.STRIPE_ENTERPRISE_PRICE_ID
  ].filter(Boolean);

  if (!validPriceIds.includes(priceId)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid price ID'
    });
  }

  // Check if user already has an active subscription
  const existingSubscription = await Subscription.findOne({
    user: req.user._id,
    status: { $in: ['active', 'trialing'] }
  });

  if (existingSubscription) {
    return res.status(400).json({
      success: false,
      error: 'User already has an active subscription'
    });
  }

  // Get or create Stripe customer
  const customer = await stripeService.createOrGetCustomer(req.user);

  // Create subscription
  const subscription = await stripeService.createSubscription(
    customer.id,
    priceId,
    {
      userId: req.user._id.toString()
    }
  );

  res.json({
    success: true,
    subscriptionId: subscription.id,
    clientSecret: subscription.latest_invoice.payment_intent.client_secret
  });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create subscription'
    });
  }
});

/**
 * @route   POST /api/payments/cancel-subscription
 * @desc    Cancel user subscription
 * @access  Private
 */
router.post('/cancel-subscription', protect, async (req, res) => {
  try {
  const { cancelAtPeriodEnd = true } = req.body;

  const subscription = await Subscription.findOne({
    user: req.user._id,
    status: { $in: ['active', 'trialing'] }
  });

  if (!subscription || !subscription.stripeSubscriptionId) {
    return res.status(404).json({
      success: false,
      error: 'No active subscription found'
    });
  }

  // Cancel subscription in Stripe
  const canceledSubscription = await stripeService.cancelSubscription(
    subscription.stripeSubscriptionId,
    cancelAtPeriodEnd
  );

  // Update local subscription
  await Subscription.findByIdAndUpdate(subscription._id, {
    status: cancelAtPeriodEnd ? 'active' : 'cancelled',
    cancelAtPeriodEnd,
    canceledAt: new Date()
  });

  res.json({
    success: true,
    message: cancelAtPeriodEnd ? 
      'Subscription will be cancelled at the end of the billing period' : 
      'Subscription cancelled immediately',
    subscription: {
      status: canceledSubscription.status,
      cancelAtPeriodEnd: canceledSubscription.cancel_at_period_end
    }
  });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to cancel subscription'
    });
  }
});

/**
 * @route   POST /api/payments/update-subscription
 * @desc    Update user subscription plan
 * @access  Private
 */
router.post('/update-subscription', async (req, res) => {
  try {
  const { newPriceId } = req.body;

  if (!newPriceId) {
    return res.status(400).json({
      success: false,
      error: 'New price ID is required'
    });
  }

  const subscription = await Subscription.findOne({
    user: req.user._id,
    status: { $in: ['active', 'trialing'] }
  });

  if (!subscription || !subscription.stripeSubscriptionId) {
    return res.status(404).json({
      success: false,
      error: 'No active subscription found'
    });
  }

  // Update subscription in Stripe
  const updatedSubscription = await stripeService.updateSubscription(
    subscription.stripeSubscriptionId,
    newPriceId
  );

  res.json({
    success: true,
    message: 'Subscription updated successfully',
    subscription: {
      id: updatedSubscription.id,
      status: updatedSubscription.status
    }
  });
  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,  
      error: error.message || 'Failed to update subscription'
    });
  }
});

/**
 * @route   POST /api/payments/billing-portal
 * @desc    Create billing portal session
 * @access  Private
 */
router.post('/billing-portal', protect, async (req, res) => {
  try {
  const { returnUrl } = req.body;

  if (!req.user.stripeCustomerId) {
    return res.status(400).json({
      success: false,
      error: 'No Stripe customer found'
    });
  }

  const session = await stripeService.createBillingPortalSession(
    req.user.stripeCustomerId,
    returnUrl || `${process.env.FRONTEND_URL}/tools`
  );

  res.json({
    success: true,
    url: session.url
  });
  } catch (error) {
    console.error('Billing portal error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create billing portal session'
    });
  }
});

/**
 * @route   GET /api/payments/subscription
 * @desc    Get user subscription details
 * @access  Private
 */
router.get('/subscription', protect, async (req, res) => {
  try {
  const subscription = await Subscription.findOne({ user: req.user._id })
    .populate('user', 'firstName lastName email');

  if (!subscription) {
    return res.json({
      success: true,
      subscription: null
    });
  }

  let stripeSubscription = null;
  if (subscription.stripeSubscriptionId) {
    try {
      stripeSubscription = await stripeService.getSubscription(subscription.stripeSubscriptionId);
    } catch (error) {
      console.error('Error fetching Stripe subscription:', error);
    }
  }

  res.json({
    success: true,
    subscription: {
      ...subscription.toObject(),
      stripeData: stripeSubscription ? {
        status: stripeSubscription.status,
        currentPeriodStart: stripeSubscription.current_period_start,
        currentPeriodEnd: stripeSubscription.current_period_end,
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
        trialEnd: stripeSubscription.trial_end
      } : null
    }
  });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get subscription details'
    });
  }
});

/**
 * @route   GET /api/payments/prices
 * @desc    Get available pricing plans
 * @access  Public
 */
router.get('/prices', async (req, res) => {
  try {
  const prices = [
    {
      id: 'free',
      name: 'Free',
      description: 'Perfect for exploring startup ideas',
      price: 0,
      currency: 'usd',
      interval: null,
      features: [
        '1 startup project',
        '2 team members',
        '5 AI content generations',
        'Basic market analysis',
        'Community support'
      ],
      priceId: null
    },
    {
      id: 'pro',
      name: 'Pro',
      description: 'For serious entrepreneurs building startups',
      price: 29,
      currency: 'usd',
      interval: 'month',
      features: [
        '10 startup projects',
        '15 team members',
        '100 AI content generations',
        'Unlimited pitch deck creation',
        'Advanced market analysis',
        'Priority support'
      ],
      priceId: process.env.STRIPE_PRO_PRICE_ID
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'For organizations and accelerators',
      price: 99,
      currency: 'usd',
      interval: 'month',
      features: [
        'Unlimited startup projects',
        'Unlimited team members',
        'Unlimited AI generations',
        'Custom AI model training',
        'Advanced analytics dashboard',
        'Dedicated support'
      ],
      priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID
    }
  ];

  res.json({
    success: true,
    prices
  });
  } catch (error) {
    console.error('Get prices error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get pricing information'
    });
  }
});

module.exports = router;