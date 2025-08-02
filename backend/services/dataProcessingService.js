const webScrapingService = require('./webScrapingService');
const openaiService = require('./openaiService');

class DataProcessingService {
  constructor() {
    this.lastProcessedData = null;
    this.lastProcessedTime = null;
    this.cacheExpiry = 30 * 60 * 1000; // 30 minutes
  }

  isCacheValid() {
    if (!this.lastProcessedTime) return false;
    return (Date.now() - this.lastProcessedTime) < this.cacheExpiry;
  }

  async processMarketData(forceRefresh = false) {
    try {
      // Return cached data if valid and not forcing refresh
      if (!forceRefresh && this.isCacheValid() && this.lastProcessedData) {
        console.log('📁 Returning cached market data');
        return this.lastProcessedData;
      }

      console.log('🔄 Processing fresh market data...');
      
      // Step 1: Scrape all sources
      const scrapedData = await webScrapingService.scrapeAllSources();
      
      // Step 2: Analyze with OpenAI
      const marketAnalysis = await openaiService.summarizeMarketData(scrapedData);
      
      // Step 3: Generate startup ideas
      const startupIdeas = await openaiService.generateStartupIdeas(marketAnalysis.summary, 8);
      
      // Step 4: Process and enrich ideas
      const enrichedIdeas = await this.enrichStartupIdeas(startupIdeas.ideas);
      
      const processedData = {
        rawData: scrapedData,
        marketAnalysis,
        startupIdeas: enrichedIdeas,
        metadata: {
          processedAt: new Date().toISOString(),
          totalSources: 4,
          totalItems: scrapedData.totalItems,
          ideasGenerated: enrichedIdeas.length,
          cacheExpiresAt: new Date(Date.now() + this.cacheExpiry).toISOString()
        }
      };

      // Cache the processed data
      this.lastProcessedData = processedData;
      this.lastProcessedTime = Date.now();
      
      return processedData;
    } catch (error) {
      console.error('Error processing market data:', error);
      throw error;
    }
  }

  async enrichStartupIdeas(ideas) {
    const enrichedIdeas = [];
    
    for (const idea of ideas) {
      try {
        // Add computed fields
        const enrichedIdea = {
          ...idea,
          id: this.generateIdeaId(idea.title),
          score: this.calculateOpportunityScore(idea),
          tags: this.extractTags(idea),
          difficulty: this.assessDifficulty(idea),
          marketTiming: this.assessMarketTiming(idea),
          createdAt: new Date().toISOString()
        };
        
        enrichedIdeas.push(enrichedIdea);
      } catch (error) {
        console.error(`Error enriching idea "${idea.title}":`, error);
        // Add basic enrichment if detailed processing fails
        enrichedIdeas.push({
          ...idea,
          id: this.generateIdeaId(idea.title || 'Unknown'),
          score: 50,
          tags: ['ai', 'startup'],
          difficulty: 'medium',
          marketTiming: 'good',
          createdAt: new Date().toISOString()
        });
      }
    }
    
    // Sort by opportunity score
    return enrichedIdeas.sort((a, b) => b.score - a.score);
  }

  generateIdeaId(title) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') + 
      '-' + Date.now().toString(36);
  }

  calculateOpportunityScore(idea) {
    let score = 50; // Base score
    
    // Market size scoring
    if (idea.marketSize && idea.marketSize.toLowerCase().includes('billion')) score += 20;
    else if (idea.marketSize && idea.marketSize.toLowerCase().includes('million')) score += 10;
    
    // Development complexity (easier = higher score)
    if (idea.developmentComplexity === 'easy') score += 15;
    else if (idea.developmentComplexity === 'medium') score += 10;
    else if (idea.developmentComplexity === 'hard') score -= 5;
    
    // Time to market (faster = higher score)
    const timeToMarketMonths = parseInt(idea.timeToMarket) || 12;
    if (timeToMarketMonths <= 3) score += 15;
    else if (timeToMarketMonths <= 6) score += 10;
    else if (timeToMarketMonths <= 12) score += 5;
    
    // Monetization model
    if (idea.monetization?.model === 'subscription') score += 15;
    else if (idea.monetization?.model === 'freemium') score += 10;
    
    // Recurring revenue potential
    if (idea.monetization?.recurringRevenue === 'high') score += 10;
    else if (idea.monetization?.recurringRevenue === 'medium') score += 5;
    
    return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
  }

  extractTags(idea) {
    const tags = new Set(['ai', 'startup']);
    
    const textToAnalyze = `${idea.title} ${idea.problem} ${idea.solution}`.toLowerCase();
    
    // AI/ML related tags
    if (textToAnalyze.includes('machine learning') || textToAnalyze.includes('ml')) tags.add('machine-learning');
    if (textToAnalyze.includes('natural language') || textToAnalyze.includes('nlp')) tags.add('nlp');
    if (textToAnalyze.includes('computer vision') || textToAnalyze.includes('cv')) tags.add('computer-vision');
    if (textToAnalyze.includes('automation')) tags.add('automation');
    if (textToAnalyze.includes('agent')) tags.add('ai-agent');
    
    // Industry tags
    if (textToAnalyze.includes('health') || textToAnalyze.includes('medical')) tags.add('healthcare');
    if (textToAnalyze.includes('finance') || textToAnalyze.includes('fintech')) tags.add('fintech');
    if (textToAnalyze.includes('education') || textToAnalyze.includes('edtech')) tags.add('edtech');
    if (textToAnalyze.includes('retail') || textToAnalyze.includes('ecommerce')) tags.add('retail');
    if (textToAnalyze.includes('enterprise')) tags.add('enterprise');
    if (textToAnalyze.includes('consumer')) tags.add('consumer');
    
    // Business model tags
    if (idea.monetization?.model) tags.add(idea.monetization.model);
    
    return Array.from(tags);
  }

  assessDifficulty(idea) {
    if (idea.developmentComplexity) {
      return idea.developmentComplexity;
    }
    
    // Fallback assessment based on AI capabilities
    const capabilities = idea.aiCapabilities || [];
    if (capabilities.length >= 4) return 'hard';
    if (capabilities.length >= 2) return 'medium';
    return 'easy';
  }

  assessMarketTiming(idea) {
    const currentYear = new Date().getFullYear();
    const textToAnalyze = `${idea.title} ${idea.problem} ${idea.solution}`.toLowerCase();
    
    // Hot trends get better timing
    if (textToAnalyze.includes('ai agent') || textToAnalyze.includes('automation')) return 'excellent';
    if (textToAnalyze.includes('generative ai') || textToAnalyze.includes('llm')) return 'excellent';
    if (textToAnalyze.includes('remote') || textToAnalyze.includes('distributed')) return 'good';
    
    return 'good'; // Default timing
  }

  async generateDetailedPlan(ideaId) {
    try {
      if (!this.lastProcessedData || !this.lastProcessedData.startupIdeas) {
        throw new Error('No processed data available. Please refresh market data first.');
      }

      const idea = this.lastProcessedData.startupIdeas.find(idea => idea.id === ideaId);
      if (!idea) {
        throw new Error(`Startup idea with ID ${ideaId} not found`);
      }

      console.log(`📊 Generating detailed plan for: ${idea.title}`);
      
      const [businessPlan, uiComponents] = await Promise.all([
        openaiService.generateBusinessPlan(idea),
        openaiService.generateUIComponents(idea)
      ]);

      return {
        idea,
        businessPlan: businessPlan.businessPlan,
        uiComponents: uiComponents.uiComponents,
        metadata: {
          generatedAt: new Date().toISOString(),
          tokensUsed: (businessPlan.tokensUsed || 0) + (uiComponents.tokensUsed || 0)
        }
      };
    } catch (error) {
      console.error('Error generating detailed plan:', error);
      throw error;
    }
  }

  getCachedData() {
    return this.lastProcessedData;
  }

  clearCache() {
    this.lastProcessedData = null;
    this.lastProcessedTime = null;
    console.log('🧹 Market data cache cleared');
  }
}

module.exports = new DataProcessingService();