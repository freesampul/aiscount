const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      console.warn('⚠️  OpenAI API key not found. Please set OPENAI_API_KEY in your .env file');
      this.client = null;
    } else {
      this.client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
    this.requestDelay = parseInt(process.env.OPENAI_REQUEST_DELAY) || 1000;
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async summarizeMarketData(scrapedData) {
    if (!this.client) {
      throw new Error('OpenAI client not initialized. Please check your API key.');
    }

    try {
      console.log('🤖 Analyzing market data with OpenAI...');
      
      const dataText = JSON.stringify(scrapedData, null, 2);
      
      const completion = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are an expert startup analyst and market researcher specializing in AI opportunities. 
            Analyze the provided market data and identify emerging trends, gaps, and opportunities in the AI space.
            Focus on practical applications where AI agents could solve real problems.
            Be concise but insightful.`
          },
          {
            role: "user",
            content: `Analyze this market research data and summarize the key trends, gaps, and opportunities for AI startups:

${dataText}

Please provide:
1. Top 3 emerging trends
2. Top 3 market gaps or unmet needs
3. Potential target audiences
4. Brief analysis of competitive landscape`
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
      });

      await this.delay(this.requestDelay);
      
      return {
        summary: completion.choices[0].message.content,
        model: completion.model,
        tokensUsed: completion.usage?.total_tokens || 0,
        analyzedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error summarizing market data:', error.message);
      throw error;
    }
  }

  async generateStartupIdeas(marketSummary, count = 5) {
    if (!this.client) {
      throw new Error('OpenAI client not initialized. Please check your API key.');
    }

    try {
      console.log(`🚀 Generating ${count} startup ideas...`);
      
      const completion = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are a startup advisor and entrepreneur with deep expertise in AI applications. 
            Generate practical, implementable startup ideas based on market research data.
            Each idea should be focused on AI agents and have clear monetization potential.
            Format your response as valid JSON.`
          },
          {
            role: "user",
            content: `Based on this market analysis, generate ${count} specific startup ideas:

${marketSummary}

For each idea, provide a JSON object with:
{
  "title": "Concise startup name/concept",
  "problem": "Specific problem it solves",
  "solution": "How AI agents address this problem",
  "targetAudience": "Primary user base",
  "aiCapabilities": ["list", "of", "required", "AI", "capabilities"],
  "monetization": {
    "model": "subscription/freemium/etc",
    "pricing": "estimated pricing strategy",
    "recurringRevenue": "potential for recurring revenue"
  },
  "marketSize": "estimated market size and growth potential",
  "competition": "brief competitive analysis",
  "developmentComplexity": "easy/medium/hard",
  "timeToMarket": "estimated months to MVP"
}

Return an array of ${count} such ideas as valid JSON.`
          }
        ],
        max_tokens: 2000,
        temperature: 0.8,
      });

      await this.delay(this.requestDelay);
      
      let ideas;
      try {
        ideas = JSON.parse(completion.choices[0].message.content);
      } catch (parseError) {
        // If JSON parsing fails, create a structured response
        console.warn('Failed to parse JSON response, creating structured response');
        ideas = [{
          title: "AI-Generated Ideas",
          problem: "Raw response processing needed",
          solution: completion.choices[0].message.content,
          targetAudience: "Developers",
          aiCapabilities: ["natural language processing"],
          monetization: {
            model: "subscription",
            pricing: "TBD",
            recurringRevenue: "high"
          },
          marketSize: "TBD",
          competition: "TBD",
          developmentComplexity: "medium",
          timeToMarket: "6"
        }];
      }

      return {
        ideas: Array.isArray(ideas) ? ideas : [ideas],
        model: completion.model,
        tokensUsed: completion.usage?.total_tokens || 0,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating startup ideas:', error.message);
      throw error;
    }
  }

  async generateBusinessPlan(startupIdea) {
    if (!this.client) {
      throw new Error('OpenAI client not initialized. Please check your API key.');
    }

    try {
      console.log(`📋 Generating business plan for: ${startupIdea.title}`);
      
      const completion = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are a business strategist and startup mentor. Generate detailed, actionable business plans 
            for AI startups. Focus on practical steps, technical implementation, and user acquisition strategies.`
          },
          {
            role: "user",
            content: `Create a comprehensive business plan for this startup idea:

${JSON.stringify(startupIdea, null, 2)}

Please provide:
1. Technical Implementation Plan:
   - Recommended tech stack
   - AI/ML requirements
   - MVP feature set
   - Development phases

2. Go-to-Market Strategy:
   - User acquisition channels
   - Pricing strategy
   - Marketing approach
   - Partnership opportunities

3. Product Development Roadmap:
   - Phase 1: MVP (months 1-3)
   - Phase 2: Growth features (months 4-6)
   - Phase 3: Scale features (months 7-12)

4. Financial Projections:
   - Initial costs
   - Revenue projections
   - Key metrics to track

5. Risk Analysis and Mitigation

Format as clear, actionable sections.`
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      });

      await this.delay(this.requestDelay);
      
      return {
        businessPlan: completion.choices[0].message.content,
        ideaTitle: startupIdea.title,
        model: completion.model,
        tokensUsed: completion.usage?.total_tokens || 0,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating business plan:', error.message);
      throw error;
    }
  }

  async generateUIComponents(startupIdea) {
    if (!this.client) {
      throw new Error('OpenAI client not initialized. Please check your API key.');
    }

    try {
      console.log(`🎨 Generating UI components for: ${startupIdea.title}`);
      
      const completion = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are a UI/UX designer and React developer. Generate practical, modern UI component 
            suggestions and code snippets for AI startups. Focus on user-friendly interfaces that showcase AI capabilities.`
          },
          {
            role: "user",
            content: `Create UI component suggestions and React code snippets for this startup:

${JSON.stringify(startupIdea, null, 2)}

Please provide:
1. Key UI Components needed
2. Sample React component code (using modern hooks)
3. Suggested user workflows
4. AI interaction patterns
5. Dashboard layout suggestions

Include actual JSX code examples that could be used with Cursor/VS Code.`
          }
        ],
        max_tokens: 1500,
        temperature: 0.6,
      });

      await this.delay(this.requestDelay);
      
      return {
        uiComponents: completion.choices[0].message.content,
        ideaTitle: startupIdea.title,
        model: completion.model,
        tokensUsed: completion.usage?.total_tokens || 0,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating UI components:', error.message);
      throw error;
    }
  }
}

module.exports = new OpenAIService();