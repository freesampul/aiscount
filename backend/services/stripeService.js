/**
 * Stripe Service
 * 
 * Handles all Stripe-related operations including:
 * - Payment processing
 * - Subscription management
 * - Customer creation and updates
 * - Webhook handling
 */

// Initialize Stripe only if API key is available
let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
} else {
  console.warn('⚠️  STRIPE_SECRET_KEY not found in environment variables. Payment features will be disabled.');
}

const User = require('../models/User');
const Subscription = require('../models/Subscription');

class StripeService {
  /**
   * Check if Stripe is configured
   */
  isConfigured() {
    return stripe !== null;
  }

  /**
   * Ensure Stripe is configured before operations
   */
  ensureConfigured() {
    if (!this.isConfigured()) {
      throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to your environment variables.');
    }
  }

  /**
   * Create or retrieve Stripe customer
   */
  async createOrGetCustomer(user) {
    this.ensureConfigured();
    try {
      // Check if user already has a Stripe customer ID
      if (user.stripeCustomerId) {
        const customer = await stripe.customers.retrieve(user.stripeCustomerId);
        return customer;
      }

      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        metadata: {
          userId: user._id.toString()
        }
      });

      // Save customer ID to user
      await User.findByIdAndUpdate(user._id, {
        stripeCustomerId: customer.id
      });

      return customer;
    } catch (error) {
      console.error('Error creating/getting Stripe customer:', error);
      throw error;
    }
  }

  /**
   * Create payment intent for one-time payments
   */
  async createPaymentIntent(amount, currency = 'usd', customerId, metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        customer: customerId,
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return paymentIntent;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Create subscription
   */
  async createSubscription(customerId, priceId, metadata = {}) {
    try {
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
        metadata
      });

      return subscription;
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId, cancelAtPeriodEnd = true) {
    try {
      const subscription = await stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: cancelAtPeriodEnd
      });

      return subscription;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  }

  /**
   * Update subscription
   */
  async updateSubscription(subscriptionId, newPriceId) {
    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      
      const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
        items: [{
          id: subscription.items.data[0].id,
          price: newPriceId,
        }],
        proration_behavior: 'create_prorations',
      });

      return updatedSubscription;
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw error;
    }
  }

  /**
   * Create billing portal session
   */
  async createBillingPortalSession(customerId, returnUrl) {
    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });

      return session;
    } catch (error) {
      console.error('Error creating billing portal session:', error);
      throw error;
    }
  }

  /**
   * Get subscription details
   */
  async getSubscription(subscriptionId) {
    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
        expand: ['latest_invoice', 'customer']
      });

      return subscription;
    } catch (error) {
      console.error('Error getting subscription:', error);
      throw error;
    }
  }

  /**
   * Handle webhook events
   */
  async handleWebhook(event) {
    try {
      console.log(`🔔 Stripe webhook received: ${event.type}`);

      switch (event.type) {
        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object);
          break;
        
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object);
          break;
        
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object);
          break;
        
        case 'invoice.payment_succeeded':
          await this.handlePaymentSucceeded(event.data.object);
          break;
        
        case 'invoice.payment_failed':
          await this.handlePaymentFailed(event.data.object);
          break;
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Error handling webhook:', error);
      throw error;
    }
  }

  /**
   * Handle subscription created
   */
  async handleSubscriptionCreated(subscription) {
    try {
      const customer = await stripe.customers.retrieve(subscription.customer);
      const user = await User.findOne({ stripeCustomerId: customer.id });
      
      if (user) {
        let planName = 'free';
        
        // Map Stripe price IDs to plan names
        const priceId = subscription.items.data[0].price.id;
        if (priceId === process.env.STRIPE_PRO_PRICE_ID) {
          planName = 'pro';
        } else if (priceId === process.env.STRIPE_ENTERPRISE_PRICE_ID) {
          planName = 'enterprise';
        }

        // Update or create subscription in database
        await Subscription.findOneAndUpdate(
          { user: user._id },
          {
            user: user._id,
            plan: planName,
            status: subscription.status,
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: customer.id,
            startDate: new Date(subscription.created * 1000),
            endDate: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null,
            billingCycle: subscription.items.data[0].price.recurring.interval === 'month' ? 'monthly' : 'annually'
          },
          { upsert: true, new: true }
        );

        console.log(`✅ Subscription created for user: ${user.email}`);
      }
    } catch (error) {
      console.error('Error handling subscription created:', error);
    }
  }

  /**
   * Handle subscription updated
   */
  async handleSubscriptionUpdated(subscription) {
    try {
      const dbSubscription = await Subscription.findOne({ 
        stripeSubscriptionId: subscription.id 
      });

      if (dbSubscription) {
        await Subscription.findByIdAndUpdate(dbSubscription._id, {
          status: subscription.status,
          endDate: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null
        });

        console.log(`✅ Subscription updated: ${subscription.id}`);
      }
    } catch (error) {
      console.error('Error handling subscription updated:', error);
    }
  }

  /**
   * Handle subscription deleted
   */
  async handleSubscriptionDeleted(subscription) {
    try {
      const dbSubscription = await Subscription.findOne({ 
        stripeSubscriptionId: subscription.id 
      });

      if (dbSubscription) {
        await Subscription.findByIdAndUpdate(dbSubscription._id, {
          status: 'cancelled',
          plan: 'free',
          endDate: new Date()
        });

        console.log(`✅ Subscription cancelled: ${subscription.id}`);
      }
    } catch (error) {
      console.error('Error handling subscription deleted:', error);
    }
  }

  /**
   * Handle payment succeeded
   */
  async handlePaymentSucceeded(invoice) {
    try {
      if (invoice.subscription) {
        const subscription = await Subscription.findOne({ 
          stripeSubscriptionId: invoice.subscription 
        });

        if (subscription) {
          await Subscription.findByIdAndUpdate(subscription._id, {
            lastPaymentDate: new Date(invoice.created * 1000),
            nextPaymentDate: invoice.next_payment_attempt ? new Date(invoice.next_payment_attempt * 1000) : null,
            amountPaid: subscription.amountPaid + (invoice.amount_paid / 100)
          });

          console.log(`✅ Payment succeeded for subscription: ${invoice.subscription}`);
        }
      }
    } catch (error) {
      console.error('Error handling payment succeeded:', error);
    }
  }

  /**
   * Handle payment failed
   */
  async handlePaymentFailed(invoice) {
    try {
      console.log(`❌ Payment failed for invoice: ${invoice.id}`);
      
      // You can add logic here to:
      // - Send notification emails
      // - Update subscription status
      // - Implement retry logic
    } catch (error) {
      console.error('Error handling payment failed:', error);
    }
  }
}

module.exports = new StripeService();