/**
 * Premium Page Component
 * 
 * Pricing and subscription plans for StartupScout
 */

import React, { useState, useEffect } from 'react';
import { 
  CheckIcon, 
  SparklesIcon, 
  RocketLaunchIcon,
  BuildingOfficeIcon,
  StarIcon,
  BoltIcon
} from '@heroicons/react/24/outline';
import CheckoutModal from '../Payments/CheckoutModal';
import { apiService } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const PremiumPage = () => {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutModal, setCheckoutModal] = useState({ isOpen: false, plan: null, priceId: null });
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    loadPlans();
    if (isAuthenticated) {
      loadCurrentSubscription();
    }
  }, [isAuthenticated]);

  const loadPlans = async () => {
    try {
      const response = await apiService.getPrices();
      if (response.success) {
        setPlans(response.prices);
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      // Fallback to default plans if API fails
      setPlans([
        {
          id: 'free',
          name: 'Free',
          description: 'Perfect for exploring startup ideas',
          price: 0,
          features: ['1 startup project', '2 team members', '5 AI content generations'],
          priceId: null
        },
        {
          id: 'pro',
          name: 'Pro',
          description: 'For serious entrepreneurs',
          price: 29,
          features: ['10 startup projects', '15 team members', '100 AI content generations'],
          priceId: process.env.REACT_APP_STRIPE_PRO_PRICE_ID
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          description: 'For organizations',
          price: 99,
          features: ['Unlimited projects', 'Unlimited team', 'Unlimited AI'],
          priceId: process.env.REACT_APP_STRIPE_ENTERPRISE_PRICE_ID
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentSubscription = async () => {
    try {
      const response = await apiService.getSubscription();
      if (response.success) {
        setCurrentSubscription(response.subscription);
      }
    } catch (error) {
      console.error('Error loading subscription:', error);
    }
  };

  const handleUpgrade = (plan) => {
    if (!isAuthenticated) {
      // Redirect to login
      window.location.href = '/login';
      return;
    }

    if (plan.priceId) {
      setCheckoutModal({
        isOpen: true,
        plan,
        priceId: plan.priceId
      });
    } else if (plan.id === 'free') {
      // Handle free plan "downgrade" if applicable
      console.log('Switching to free plan');
    }
  };

  const closeCheckoutModal = () => {
    setCheckoutModal({ isOpen: false, plan: null, priceId: null });
  };

  const isCurrentPlan = (planId) => {
    return currentSubscription?.plan === planId || 
           (!currentSubscription && planId === 'free');
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-brand-primary/10 rounded-full border border-brand-primary/20 mb-6">
            <StarIcon className="w-4 h-4 text-brand-primary" />
            <span className="text-sm text-brand-primary font-medium">Pricing Plans</span>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-bold gradient-text mb-6">
            Choose Your Plan
          </h1>
          <p className="text-xl text-dark-400 max-w-3xl mx-auto">
            From startup idea to funded company - we have the right plan for your entrepreneurial journey
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center mt-8">
            <div className="bg-dark-800/50 p-1 rounded-lg border border-dark-700/50">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  billingCycle === 'monthly'
                    ? 'bg-brand-primary text-white'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  billingCycle === 'yearly'
                    ? 'bg-brand-primary text-white'
                    : 'text-dark-400 hover:text-white'
                }`}
              >
                Yearly
                <span className="ml-1 text-xs bg-brand-secondary text-white px-2 py-0.5 rounded">
                  Save 20%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {loading ? (
            // Loading skeleton
            [1,2,3].map(i => (
              <div key={i} className="glass-effect rounded-2xl p-8 border border-dark-700/50 animate-pulse">
                <div className="h-6 bg-dark-700 rounded mb-4"></div>
                <div className="h-4 bg-dark-800 rounded mb-2"></div>
                <div className="h-8 bg-dark-700 rounded mb-6"></div>
              </div>
            ))
          ) : (
            plans.map((plan) => {
              const price = plan.price || 0;
              const isPopular = plan.id === 'pro';
              const IconComponent = plan.id === 'free' ? SparklesIcon : 
                                   plan.id === 'pro' ? RocketLaunchIcon : BuildingOfficeIcon;

              return (
                <div
                  key={plan.id}
                  className={`relative glass-effect rounded-2xl p-8 border transition-all duration-300 ${
                    isPopular
                      ? 'border-brand-primary/50 ring-1 ring-brand-primary/20 scale-105'
                      : 'border-dark-700/50 hover:border-dark-600/50'
                  }`}
                >
                  {/* Popular Badge */}
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-brand-primary to-brand-secondary px-4 py-1 rounded-full">
                        <span className="text-white text-sm font-medium">Most Popular</span>
                      </div>
                    </div>
                  )}

                  {/* Current Plan Badge */}
                  {isCurrentPlan(plan.id) && (
                    <div className="absolute -top-4 right-4">
                      <div className="bg-green-500 px-3 py-1 rounded-full">
                        <span className="text-white text-xs font-medium">Current</span>
                      </div>
                    </div>
                  )}

                  {/* Plan Header */}
                  <div className="text-center mb-8">
                    <div className={`w-16 h-16 mx-auto rounded-xl flex items-center justify-center mb-4 ${
                      isPopular
                        ? 'bg-gradient-to-br from-brand-primary to-brand-secondary'
                        : 'bg-dark-800/50 border border-dark-700/50'
                    }`}>
                      <IconComponent className={`w-8 h-8 ${
                        isPopular ? 'text-white' : 'text-brand-primary'
                      }`} />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                    <p className="text-dark-400 text-sm">{plan.description}</p>
                    
                    <div className="mt-6">
                      <div className="flex items-baseline justify-center">
                        <span className="text-4xl font-bold text-white">${price}</span>
                        {price > 0 && (
                          <span className="text-dark-400 ml-1">/mo</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-4 mb-8">
                    {plan.features?.map((feature, index) => (
                      <div key={index} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-brand-primary mt-0.5 mr-3 flex-shrink-0" />
                        <span className="text-dark-300 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleUpgrade(plan)}
                    disabled={isCurrentPlan(plan.id)}
                    className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                      isCurrentPlan(plan.id)
                        ? 'bg-dark-800/50 text-dark-300 border border-dark-700/50 cursor-not-allowed'
                        : plan.id === 'free'
                        ? 'bg-dark-800/50 text-dark-300 border border-dark-700/50 hover:bg-dark-700/50'
                        : isPopular
                        ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white hover:shadow-glow'
                        : 'bg-dark-800 text-white border border-dark-700 hover:bg-dark-700'
                    }`}
                  >
                    {isCurrentPlan(plan.id) ? 'Current Plan' : 
                     plan.id === 'free' ? 'Downgrade to Free' : 
                     `Upgrade to ${plan.name}`}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Checkout Modal */}
        <CheckoutModal
          isOpen={checkoutModal.isOpen}
          onClose={closeCheckoutModal}
          plan={checkoutModal.plan}
          priceId={checkoutModal.priceId}
        />

        {/* Features Comparison */}
        <div className="glass-effect rounded-2xl p-8 border border-dark-700/50 mb-16">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">Feature Comparison</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700/50">
                  <th className="text-left py-4 text-dark-300">Features</th>
                  <th className="text-center py-4 text-dark-300">Free</th>
                  <th className="text-center py-4 text-brand-primary">Pro</th>
                  <th className="text-center py-4 text-dark-300">Enterprise</th>
                </tr>
              </thead>
              <tbody className="space-y-2">
                {[
                  { feature: 'Startup Projects', free: '1', pro: '10', enterprise: 'Unlimited' },
                  { feature: 'Team Members', free: '2', pro: '15', enterprise: 'Unlimited' },
                  { feature: 'AI Content Generation', free: '5/month', pro: '100/month', enterprise: 'Unlimited' },
                  { feature: 'Text Tokens', free: '10K', pro: '500K', enterprise: 'Unlimited' },
                  { feature: 'Image Generation', free: '2/month', pro: '100/month', enterprise: 'Unlimited' },
                  { feature: 'Business Plan Generation', free: '❌', pro: '10/month', enterprise: 'Unlimited' },
                  { feature: 'Advanced Analytics', free: '❌', pro: '✅', enterprise: '✅' },
                  { feature: 'API Access', free: '❌', pro: '❌', enterprise: '✅' },
                  { feature: 'Priority Support', free: '❌', pro: '✅', enterprise: '✅' },
                  { feature: 'Custom Branding', free: '❌', pro: '✅', enterprise: '✅' }
                ].map((row, index) => (
                  <tr key={index} className="border-b border-dark-800/50">
                    <td className="py-3 text-dark-300">{row.feature}</td>
                    <td className="py-3 text-center text-dark-400">{row.free}</td>
                    <td className="py-3 text-center text-brand-primary font-medium">{row.pro}</td>
                    <td className="py-3 text-center text-dark-300">{row.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-white mb-6">Frequently Asked Questions</h3>
          <div className="max-w-3xl mx-auto space-y-6">
            {[
              {
                q: "Can I upgrade or downgrade my plan anytime?",
                a: "Yes! You can change your plan at any time. Upgrades take effect immediately, and downgrades take effect at the end of your current billing cycle."
              },
              {
                q: "What happens to my data if I downgrade?",
                a: "Your data is always safe. If you exceed limits after downgrading, some features may be restricted until you upgrade again or reduce usage."
              },
              {
                q: "Do you offer refunds?",
                a: "We offer a 30-day money-back guarantee for all paid plans. Contact support if you're not satisfied."
              },
              {
                q: "Is there a free trial for paid plans?",
                a: "Yes! All paid plans come with a 14-day free trial. No credit card required to start."
              }
            ].map((faq, index) => (
              <div key={index} className="glass-effect rounded-lg p-6 border border-dark-700/30 text-left">
                <h4 className="font-semibold text-white mb-2">{faq.q}</h4>
                <p className="text-dark-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumPage;