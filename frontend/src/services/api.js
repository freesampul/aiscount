import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes timeout for AI processing and web scraping
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.status);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const apiService = {
  // Health check
  async healthCheck() {
    const response = await api.get('/health');
    return response.data;
  },

  // Authentication
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  async register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  async getProfile() {
    const token = localStorage.getItem('accessToken');
    const response = await api.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get startup opportunities
  async getOpportunities(forceRefresh = false) {
    const response = await api.get(`/opportunities${forceRefresh ? '?refresh=true' : ''}`);
    return response.data;
  },

  // Get market trends
  async getTrends() {
    const response = await api.get('/trends');
    return response.data;
  },

  // Get detailed business plan for an idea
  async getDetailedPlan(ideaId) {
    const response = await api.get(`/opportunities/${ideaId}/plan`);
    return response.data;
  },

  // Force refresh market data
  async refreshData() {
    const response = await api.post('/refresh');
    return response.data;
  },

  // Startup management
  async getStartups() {
    const token = localStorage.getItem('accessToken');
    const response = await api.get('/startups', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async createStartup(startupData) {
    const token = localStorage.getItem('accessToken');
    const response = await api.post('/startups', startupData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Payments and Subscriptions
  async createSubscription(priceId) {
    const token = localStorage.getItem('accessToken');
    const response = await api.post('/payments/create-subscription', { priceId }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async cancelSubscription(cancelAtPeriodEnd = true) {
    const token = localStorage.getItem('accessToken');
    const response = await api.post('/payments/cancel-subscription', { cancelAtPeriodEnd }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async getSubscription() {
    const token = localStorage.getItem('accessToken');
    const response = await api.get('/payments/subscription', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async createBillingPortalSession(returnUrl) {
    const token = localStorage.getItem('accessToken');
    const response = await api.post('/payments/billing-portal', { returnUrl }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async getPrices() {
    const response = await api.get('/payments/prices');
    return response.data;
  },

  // Manage favorites
  async manageFavorite(ideaId, action) {
    const response = await api.post('/favorites', { ideaId, action });
    return response.data;
  }
};

export default api;