const express = require('express');
const cors = require('cors');
require('dotenv').config();

const dataProcessingService = require('./services/dataProcessingService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware - Enhanced CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());

// Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running', 
    timestamp: new Date().toISOString(),
    openaiConfigured: !!process.env.OPENAI_API_KEY
  });
});

// Get startup opportunities and market analysis
app.get('/api/opportunities', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    console.log(`📊 Fetching opportunities (refresh: ${forceRefresh})`);
    
    const data = await dataProcessingService.processMarketData(forceRefresh);
    
    res.json({
      success: true,
      opportunities: data.startupIdeas,
      marketAnalysis: data.marketAnalysis,
      metadata: data.metadata
    });
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch opportunities',
      message: error.message 
    });
  }
});

// Get market trends and raw data
app.get('/api/trends', async (req, res) => {
  try {
    const cachedData = dataProcessingService.getCachedData();
    
    if (!cachedData) {
      return res.status(404).json({
        success: false,
        error: 'No market data available. Please fetch opportunities first.'
      });
    }
    
    res.json({
      success: true,
      trends: cachedData.marketAnalysis,
      rawData: cachedData.rawData,
      metadata: cachedData.metadata
    });
  } catch (error) {
    console.error('Error fetching trends:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch trends',
      message: error.message 
    });
  }
});

// Generate detailed business plan for a specific idea
app.get('/api/opportunities/:ideaId/plan', async (req, res) => {
  try {
    const { ideaId } = req.params;
    console.log(`📋 Generating detailed plan for idea: ${ideaId}`);
    
    const detailedPlan = await dataProcessingService.generateDetailedPlan(ideaId);
    
    res.json({
      success: true,
      ...detailedPlan
    });
  } catch (error) {
    console.error('Error generating detailed plan:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to generate detailed plan',
      message: error.message 
    });
  }
});

// Force refresh market data
app.post('/api/refresh', async (req, res) => {
  try {
    console.log('🔄 Forcing market data refresh...');
    dataProcessingService.clearCache();
    
    const data = await dataProcessingService.processMarketData(true);
    
    res.json({
      success: true,
      message: 'Market data refreshed successfully',
      opportunities: data.startupIdeas.length,
      metadata: data.metadata
    });
  } catch (error) {
    console.error('Error refreshing data:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to refresh market data',
      message: error.message 
    });
  }
});

// Favorite opportunities route (basic localStorage-based for now)
app.post('/api/favorites', async (req, res) => {
  try {
    const { ideaId, action } = req.body; // action: 'add' or 'remove'
    
    // For now, we'll just acknowledge the request
    // In a full implementation, this would save to a database
    res.json({ 
      success: true,
      message: `Idea ${ideaId} ${action === 'add' ? 'added to' : 'removed from'} favorites`,
      ideaId,
      action
    });
  } catch (error) {
    console.error('Error managing favorites:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to manage favorites',
      message: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;