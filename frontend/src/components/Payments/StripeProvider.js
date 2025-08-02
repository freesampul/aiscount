/**
 * Stripe Provider Component
 * 
 * Wraps the app with Stripe context for payment processing
 */

import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

// Load Stripe with error handling
const getStripePromise = () => {
  const publishableKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
  if (!publishableKey) {
    console.warn('⚠️  REACT_APP_STRIPE_PUBLISHABLE_KEY is not set. Payment features will be disabled.');
    return null;
  }
  if (publishableKey.includes('placeholder')) {
    console.warn('⚠️  Using placeholder Stripe key. Please add your real Stripe publishable key to .env');
    return null;
  }
  return loadStripe(publishableKey);
};

const stripePromise = getStripePromise();

const StripeProvider = ({ children }) => {
  const options = {
    // Stripe Elements appearance customization
    appearance: {
      theme: 'night',
      variables: {
        colorPrimary: '#8B5CF6', // brand-primary
        colorBackground: '#111827', // dark-900
        colorText: '#F9FAFB', // white
        colorDanger: '#EF4444', // red-500
        fontFamily: 'Inter, system-ui, sans-serif',
        spacingUnit: '4px',
        borderRadius: '8px',
      },
      rules: {
        '.Input': {
          backgroundColor: '#1F2937', // dark-800
          border: '1px solid #374151', // dark-600
          boxShadow: 'none',
        },
        '.Input:focus': {
          border: '1px solid #8B5CF6', // brand-primary
          boxShadow: '0 0 0 1px #8B5CF6',
        },
        '.Label': {
          color: '#D1D5DB', // dark-300
          fontSize: '14px',
          fontWeight: '500',
        }
      }
    }
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      {children}
    </Elements>
  );
};

export default StripeProvider;