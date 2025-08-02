#!/usr/bin/env node

/**
 * Create Default Subscriptions Script
 * 
 * Creates default subscriptions for existing users to enable premium features
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { connectToDatabase, disconnectFromDatabase } = require('../config/database');
const User = require('../models/User');
const Subscription = require('../models/Subscription');

const createDefaultSubscriptions = async () => {
  try {
    console.log('🔧 Creating default subscriptions for users...');

    await connectToDatabase(process.env.MONGODB_URI);

    // Get all users without subscriptions
    const users = await User.find({ subscription: { $exists: false } });

    console.log(`📊 Found ${users.length} users without subscriptions`);

    for (const user of users) {
      // Determine plan based on user email (admin gets enterprise)
      let plan = 'free';
      let planDisplayName = 'Free Plan';
      
      if (user.email.includes('admin')) {
        plan = 'enterprise';
        planDisplayName = 'Enterprise Plan';
      } else if (user.plan === 'pro') {
        plan = 'pro';
        planDisplayName = 'Pro Plan';
      }

      // Create subscription
      const subscription = new Subscription({
        user: user._id,
        plan,
        planDisplayName,
        billing: {
          cycle: plan === 'free' ? 'lifetime' : 'monthly',
          amount: plan === 'free' ? 0 : (plan === 'pro' ? 29 : 99),
          currency: 'USD',
          isAutoRenew: plan !== 'free'
        },
        status: 'active',
        features: Subscription.getPlanFeatures(plan),
        startDate: new Date()
      });

      await subscription.save();

      // Update user with subscription reference
      user.subscription = subscription._id;
      await user.save();

      console.log(`✅ Created ${plan} subscription for: ${user.email}`);
    }

    console.log('✅ All subscriptions created successfully!');

  } catch (error) {
    console.error('❌ Error creating subscriptions:', error);
  } finally {
    await disconnectFromDatabase();
  }
};

// Run the script
createDefaultSubscriptions();