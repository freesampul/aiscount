# 🎯 Stripe Payment Integration Setup Guide

This guide walks you through setting up Stripe payments for your StartupScout application.

## 📋 Prerequisites

1. **Stripe Account**: Create a free account at [stripe.com](https://stripe.com)
2. **Environment Variables**: You'll need to add keys to both backend and frontend

## 🔑 Required Environment Variables

### Backend Environment Variables (`.env` file in `/backend` folder)

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Stripe Price IDs (you'll create these in Step 3)
STRIPE_PRO_PRICE_ID=price_your_pro_monthly_id
STRIPE_ENTERPRISE_PRICE_ID=price_your_enterprise_monthly_id
```

### Frontend Environment Variables (`.env` file in `/frontend` folder)

```bash
# Stripe Frontend Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
```

## 🚀 Step-by-Step Setup

### Step 1: Get Your Stripe API Keys

1. **Log into your Stripe Dashboard**: [dashboard.stripe.com](https://dashboard.stripe.com)

2. **Navigate to API Keys**:
   - Go to "Developers" → "API keys" in the left sidebar

3. **Copy Your Keys**:
   - **Publishable key** (starts with `pk_test_`): Copy this for frontend
   - **Secret key** (starts with `sk_test_`): Copy this for backend
   - ⚠️ **Keep your secret key secure** - never expose it in frontend code!

### Step 2: Create Products and Pricing

1. **Go to Products**: In Stripe Dashboard, click "Products" in the left sidebar

2. **Create Pro Plan**:
   - Click "Add product"
   - Name: "Pro Plan"
   - Description: "For serious entrepreneurs building startups"
   - Click "Add pricing"
   - Select "Recurring"
   - Price: $29.00
   - Billing period: Monthly
   - Click "Save product"
   - **Copy the Price ID** (starts with `price_`) - this goes in `STRIPE_PRO_PRICE_ID`

3. **Create Enterprise Plan**:
   - Click "Add product"
   - Name: "Enterprise Plan"  
   - Description: "For organizations and accelerators"
   - Click "Add pricing"
   - Select "Recurring"
   - Price: $99.00
   - Billing period: Monthly
   - Click "Save product"
   - **Copy the Price ID** (starts with `price_`) - this goes in `STRIPE_ENTERPRISE_PRICE_ID`

### Step 3: Set Up Webhooks

1. **Go to Webhooks**: In Stripe Dashboard, click "Developers" → "Webhooks"

2. **Add Endpoint**:
   - Click "Add endpoint"
   - **Endpoint URL**: `https://yourdomain.com/api/webhooks/stripe`
     - For local testing: `http://localhost:3001/api/webhooks/stripe`
   
3. **Select Events**:
   - Click "Select events"
   - Add these events:
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
   - Click "Add events"

4. **Get Webhook Secret**:
   - After creating the webhook, click on it
   - In the "Signing secret" section, click "Reveal"
   - **Copy the signing secret** (starts with `whsec_`) - this goes in `STRIPE_WEBHOOK_SECRET`

## 📁 Create Your Environment Files

### Backend `.env` file (create in `/backend/.env`):

```bash
# Database Configuration
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=startupscout

# JWT Configuration  
JWT_SECRET=your-super-secret-jwt-key-32-characters-long
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET_HERE
STRIPE_PRO_PRICE_ID=price_YOUR_PRO_PRICE_ID_HERE
STRIPE_ENTERPRISE_PRICE_ID=price_YOUR_ENTERPRISE_PRICE_ID_HERE
```

### Frontend `.env` file (create in `/frontend/.env`):

```bash
# Stripe Frontend Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_PUBLISHABLE_KEY_HERE
```

## 🧪 Testing Your Setup

### Test Cards (Use these in Test Mode)

- **Successful Payment**: `4242424242424242`
- **Declined Payment**: `4000000000000002`
- **3D Secure Authentication**: `4000000000003220`

### Test Flow

1. **Start both servers**:
   ```bash
   # Backend (in /backend folder)
   npm start
   
   # Frontend (in /frontend folder)  
   npm start
   ```

2. **Visit Premium Page**: Go to `http://localhost:3000/premium`

3. **Try Upgrading**: 
   - Click "Upgrade to Pro"
   - Use test card `4242424242424242`
   - Use any future expiry date (e.g., 12/25)
   - Use any 3-digit CVC (e.g., 123)
   - Use any ZIP code (e.g., 12345)

4. **Verify Success**:
   - Check Stripe Dashboard for the new customer and subscription
   - Check your application logs for webhook events
   - User should be redirected to `/tools` page

## 🔧 Troubleshooting

### Common Issues

1. **"Stripe is not configured" Error**:
   - Make sure `STRIPE_SECRET_KEY` is in your backend `.env`
   - Restart your backend server after adding the key

2. **"Payment processing is not configured" Error**:
   - Check that your Stripe keys are correct and not expired
   - Ensure you're using test keys (start with `sk_test_` and `pk_test_`)

3. **Webhook Events Not Working**:
   - For local development, use a tool like [ngrok](https://ngrok.com) to expose your local server
   - Make sure webhook URL is correct in Stripe Dashboard
   - Check webhook signing secret matches your `.env`

4. **Invalid Price ID Error**:
   - Make sure price IDs are correctly copied from Stripe Dashboard
   - Price IDs should start with `price_`

### Logs to Check

- **Backend logs**: Look for Stripe-related console messages
- **Frontend console**: Check browser dev tools for any JavaScript errors
- **Stripe Dashboard**: Check the "Events" section for webhook delivery status

## 🚀 Going Live (Production)

### When ready for production:

1. **Get Live API Keys**:
   - In Stripe Dashboard, toggle to "Live mode"
   - Copy the live publishable and secret keys
   - Update your production environment variables

2. **Update Webhook URL**:
   - Change webhook endpoint to your production domain
   - Test webhook delivery in production

3. **Test with Real Cards**:
   - Use small amounts for initial testing
   - Verify email receipts and customer communication

## 🎉 Success!

Once configured, your users will be able to:
- ✅ Subscribe to Pro ($29/month) or Enterprise ($99/month) plans
- ✅ Manage their billing through Stripe's customer portal
- ✅ Receive automatic email receipts
- ✅ Have their subscription status updated in real-time via webhooks

## 📞 Support

- **Stripe Documentation**: [docs.stripe.com](https://docs.stripe.com)
- **Stripe Support**: Available through your Stripe Dashboard
- **Test Your Integration**: Use Stripe's built-in testing tools

---

*This setup enables secure, PCI-compliant payment processing for your StartupScout application!* 🔒💳