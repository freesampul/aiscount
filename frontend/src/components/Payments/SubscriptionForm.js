/**
 * Subscription Form Component
 * 
 * Handles subscription creation with Stripe Elements
 */

import React, { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCardIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../../services/api';

const SubscriptionForm = ({ priceId, planName, onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Create subscription
      const subscriptionResponse = await apiService.createSubscription(priceId);
      
      if (!subscriptionResponse.success) {
        throw new Error(subscriptionResponse.error);
      }

      // Confirm payment
      const { error: stripeError } = await stripe.confirmPayment({
        elements,
        clientSecret: subscriptionResponse.clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/tools`,
        },
        redirect: 'if_required'
      });

      if (stripeError) {
        if (stripeError.type === 'card_error' || stripeError.type === 'validation_error') {
          setError(stripeError.message);
        } else {
          setError('An unexpected error occurred.');
        }
      } else {
        // Payment succeeded
        console.log('✅ Subscription created successfully');
        if (onSuccess) {
          onSuccess(subscriptionResponse);
        } else {
          navigate('/tools');
        }
      }
    } catch (err) {
      console.error('Subscription error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to create subscription';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Plan Summary */}
      <div className="bg-dark-800/30 border border-dark-700/50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">{planName} Plan</h3>
            <p className="text-dark-400 text-sm">Monthly subscription</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">
              ${planName === 'Pro' ? '29' : '99'}
            </div>
            <div className="text-dark-400 text-sm">per month</div>
          </div>
        </div>
      </div>

      {/* Payment Element */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <CreditCardIcon className="w-5 h-5 text-brand-primary" />
          <h3 className="text-lg font-semibold text-white">Payment Information</h3>
        </div>
        
        <div className="p-4 bg-dark-800/50 border border-dark-700/50 rounded-lg">
          <PaymentElement />
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="flex items-start space-x-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-red-400 font-medium">Payment Error</h4>
            <p className="text-red-300 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Security Notice */}
      <div className="flex items-start space-x-3 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
        <ShieldCheckIcon className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="text-green-400 font-medium">Secure Payment</h4>
          <p className="text-green-300 text-sm mt-1">
            Your payment information is encrypted and secure. Powered by Stripe.
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || isLoading}
        className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold rounded-lg hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-dark-900 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            Processing...
          </>
        ) : (
          `Subscribe to ${planName} Plan`
        )}
      </button>
    </form>
  );
};

export default SubscriptionForm;