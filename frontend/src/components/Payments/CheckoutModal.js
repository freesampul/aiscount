/**
 * Checkout Modal Component
 * 
 * Modal wrapper for subscription checkout form
 */

import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import SubscriptionForm from './SubscriptionForm';
import { apiService } from '../../services/api';

// Initialize Stripe with error handling
const getStripePromise = () => {
  const publishableKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
  if (!publishableKey) {
    console.error('❌ REACT_APP_STRIPE_PUBLISHABLE_KEY is not set in environment variables');
    return null;
  }
  return loadStripe(publishableKey);
};

const stripePromise = getStripePromise();

const CheckoutModal = ({ isOpen, onClose, plan, priceId }) => {
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && priceId) {
      initializePayment();
    }
  }, [isOpen, priceId]);

  const initializePayment = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiService.createSubscription(priceId);
      
      if (response.success) {
        setClientSecret(response.clientSecret);
      } else {
        setError(response.error || 'Failed to initialize payment');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to initialize payment');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    onClose();
    // Optionally show success message or redirect
    window.location.href = '/tools';
  };

  const handleError = (errorMessage) => {
    setError(errorMessage);
  };

  if (!isOpen) return null;

  const appearance = {
    theme: 'night',
    variables: {
      colorPrimary: '#8B5CF6',
      colorBackground: '#111827',
      colorText: '#F9FAFB',
      colorDanger: '#EF4444',
      fontFamily: 'Inter, system-ui, sans-serif',
      spacingUnit: '4px',
      borderRadius: '8px',
    },
    rules: {
      '.Input': {
        backgroundColor: '#1F2937',
        border: '1px solid #374151',
        boxShadow: 'none',
      },
      '.Input:focus': {
        border: '1px solid #8B5CF6',
        boxShadow: '0 0 0 1px #8B5CF6',
      },
    }
  };

  // Don't render if Stripe is not configured
  if (!stripePromise) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
            onClick={onClose}
          ></div>
          <div className="inline-block align-bottom bg-dark-900 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-dark-700/50">
            <div className="flex items-center justify-between p-6 border-b border-dark-700/50">
              <h3 className="text-xl font-semibold text-white">Payment Not Available</h3>
              <button onClick={onClose} className="text-dark-400 hover:text-white transition-colors">
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 text-center">
              <div className="text-yellow-400 mb-4">⚠️ Stripe is not configured</div>
              <p className="text-dark-300 mb-4">Please add your Stripe publishable key to the .env file</p>
              <button onClick={onClose} className="px-4 py-2 bg-dark-700 text-white rounded-lg hover:bg-dark-600 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal */}
        <div className="inline-block align-bottom bg-dark-900 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-dark-700/50">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-dark-700/50">
            <h3 className="text-xl font-semibold text-white">
              Subscribe to {plan?.name}
            </h3>
            <button
              onClick={onClose}
              className="text-dark-400 hover:text-white transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-3 text-white">Initializing payment...</span>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-400 mb-4">{error}</div>
                <button
                  onClick={initializePayment}
                  className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : clientSecret && stripePromise ? (
              <Elements stripe={stripePromise} options={options}>
                <SubscriptionForm
                  priceId={priceId}
                  planName={plan?.name}
                  onSuccess={handleSuccess}
                  onError={handleError}
                />
              </Elements>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;