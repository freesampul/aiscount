const http = require('http');

const server = http.createServer((req, res) => {
  // Enable CORS - more permissive configuration
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  res.setHeader('Content-Type', 'application/json');
  
  if (req.url === '/api/health') {
    res.writeHead(200);
    res.end(JSON.stringify({
      status: 'Minimal server is running',
      timestamp: new Date().toISOString(),
      port: 3001
    }));
  } else if (req.url === '/api/opportunities' || req.url === '/api/opportunities?refresh=true') {
    // Simulate AI processing delay for demo purposes
    setTimeout(() => {
      res.writeHead(200);
      res.end(JSON.stringify({
        success: true,
        opportunities: [
          {
            id: 'demo-ai-content-generator',
            title: 'AI-Powered Content Generator for Small Businesses',
            problem: 'Small businesses struggle to create consistent, engaging content for social media and marketing campaigns due to limited time and resources.',
            solution: 'An AI agent that automatically generates personalized content based on business type, target audience, and brand voice, scheduling posts across multiple platforms.',
            targetAudience: 'Small business owners, entrepreneurs, and marketing agencies',
            aiCapabilities: ['natural language processing', 'content generation', 'brand voice analysis'],
            monetization: {
              model: 'subscription',
              pricing: '$29-99/month tiered pricing',
              recurringRevenue: 'high'
            },
            marketSize: 'Growing $42B content marketing industry',
            competition: 'Limited AI-focused competitors in SMB space',
            developmentComplexity: 'medium',
            timeToMarket: '4',
            score: 92,
            tags: ['ai', 'content', 'saas', 'marketing', 'smb'],
            difficulty: 'medium',
            marketTiming: 'excellent',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-customer-support',
            title: 'Intelligent Customer Support Agent',
            problem: 'E-commerce businesses lose customers due to slow response times and inconsistent support quality.',
            solution: 'An AI-powered customer support system that provides instant, personalized responses while learning from each interaction.',
            targetAudience: 'E-commerce businesses, SaaS companies, online retailers',
            aiCapabilities: ['natural language understanding', 'sentiment analysis', 'automated responses'],
            monetization: {
              model: 'freemium',
              pricing: 'Free tier + $19-199/month premium',
              recurringRevenue: 'high'
            },
            marketSize: '$24B customer service software market',
            competition: 'Established players but room for AI innovation',
            developmentComplexity: 'hard',
            timeToMarket: '8',
            score: 87,
            tags: ['ai', 'customer-service', 'saas', 'ecommerce'],
            difficulty: 'hard',
            marketTiming: 'good',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-code-reviewer',
            title: 'AI Code Review Assistant',
            problem: 'Development teams spend 20-30% of their time on code reviews, leading to bottlenecks and delayed releases.',
            solution: 'An AI agent that performs automated code reviews, identifies bugs, suggests improvements, and maintains coding standards.',
            targetAudience: 'Software development teams, tech companies, DevOps engineers',
            aiCapabilities: ['code analysis', 'pattern recognition', 'vulnerability detection'],
            monetization: {
              model: 'subscription',
              pricing: '$49-299/month per team',
              recurringRevenue: 'high'
            },
            marketSize: '$28B DevOps tools market',
            competition: 'Emerging AI tools but no dominant player',
            developmentComplexity: 'hard',
            timeToMarket: '10',
            score: 89,
            tags: ['ai', 'devtools', 'saas', 'enterprise'],
            difficulty: 'hard',
            marketTiming: 'excellent',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-personal-trainer',
            title: 'AI Personal Fitness Coach',
            problem: 'Personal trainers are expensive and scheduling is difficult, leading to inconsistent workout routines.',
            solution: 'An AI fitness coach that creates personalized workout plans, tracks progress, and provides real-time form corrections.',
            targetAudience: 'Fitness enthusiasts, busy professionals, home gym users',
            aiCapabilities: ['computer vision', 'motion analysis', 'personalization'],
            monetization: {
              model: 'freemium',
              pricing: 'Free tier + $9.99-29.99/month',
              recurringRevenue: 'high'
            },
            marketSize: '$96B fitness industry',
            competition: 'Fragmented market with room for AI innovation',
            developmentComplexity: 'medium',
            timeToMarket: '6',
            score: 83,
            tags: ['ai', 'fitness', 'mobile', 'consumer'],
            difficulty: 'medium',
            marketTiming: 'good',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-financial-advisor',
            title: 'AI Personal Financial Advisor',
            problem: 'Financial advisors are costly and many people lack access to personalized investment guidance.',
            solution: 'An AI agent that analyzes spending patterns, recommends investments, and provides personalized financial planning.',
            targetAudience: 'Young professionals, retail investors, financial planning newcomers',
            aiCapabilities: ['financial analysis', 'risk assessment', 'portfolio optimization'],
            monetization: {
              model: 'freemium',
              pricing: 'Free basic + $19-99/month premium',
              recurringRevenue: 'high'
            },
            marketSize: '$71B wealth management market',
            competition: 'Robo-advisors exist but AI personalization is limited',
            developmentComplexity: 'hard',
            timeToMarket: '12',
            score: 91,
            tags: ['ai', 'fintech', 'saas', 'consumer'],
            difficulty: 'hard',
            marketTiming: 'excellent',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-recipe-generator',
            title: 'AI Recipe & Meal Planner',
            problem: 'People struggle with meal planning, dietary restrictions, and food waste from unused ingredients.',
            solution: 'An AI chef that creates personalized recipes based on available ingredients, dietary needs, and taste preferences.',
            targetAudience: 'Home cooks, busy families, health-conscious individuals',
            aiCapabilities: ['recipe generation', 'nutritional analysis', 'ingredient optimization'],
            monetization: {
              model: 'freemium',
              pricing: 'Free basic + $4.99-14.99/month premium',
              recurringRevenue: 'medium'
            },
            marketSize: '$150B food delivery and meal kit market',
            competition: 'Recipe apps exist but AI personalization is limited',
            developmentComplexity: 'easy',
            timeToMarket: '3',
            score: 78,
            tags: ['ai', 'food', 'mobile', 'consumer'],
            difficulty: 'easy',
            marketTiming: 'good',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-language-tutor',
            title: 'AI Language Learning Companion',
            problem: 'Language learning apps lack conversational practice and personalized feedback on pronunciation and grammar.',
            solution: 'An AI tutor that engages in natural conversations, corrects pronunciation, and adapts lessons to learning style.',
            targetAudience: 'Language learners, international students, business professionals',
            aiCapabilities: ['speech recognition', 'natural language processing', 'adaptive learning'],
            monetization: {
              model: 'freemium',
              pricing: 'Free tier + $9.99-24.99/month',
              recurringRevenue: 'high'
            },
            marketSize: '$56B language learning market',
            competition: 'Duolingo dominates but AI conversation is underexplored',
            developmentComplexity: 'medium',
            timeToMarket: '7',
            score: 85,
            tags: ['ai', 'education', 'mobile', 'consumer'],
            difficulty: 'medium',
            marketTiming: 'excellent',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-sales-assistant',
            title: 'AI Sales Pipeline Manager',
            problem: 'Sales teams spend too much time on administrative tasks instead of selling, missing follow-ups and opportunities.',
            solution: 'An AI sales assistant that manages pipelines, automates follow-ups, and provides intelligent lead scoring.',
            targetAudience: 'Sales teams, small businesses, B2B companies',
            aiCapabilities: ['lead scoring', 'email automation', 'predictive analytics'],
            monetization: {
              model: 'subscription',
              pricing: '$29-149/month per user',
              recurringRevenue: 'high'
            },
            marketSize: '$40B CRM software market',
            competition: 'Salesforce dominates but AI integration is limited',
            developmentComplexity: 'medium',
            timeToMarket: '5',
            score: 88,
            tags: ['ai', 'sales', 'saas', 'enterprise'],
            difficulty: 'medium',
            marketTiming: 'excellent',
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo-ai-mental-health',
            title: 'AI Mental Health Companion',
            problem: 'Mental health support is expensive and not always accessible when needed most.',
            solution: 'An AI companion that provides 24/7 emotional support, tracks mood patterns, and suggests coping strategies.',
            targetAudience: 'Individuals seeking mental health support, therapy supplement users',
            aiCapabilities: ['sentiment analysis', 'conversational AI', 'mood tracking'],
            monetization: {
              model: 'freemium',
              pricing: 'Free support + $14.99-39.99/month premium',
              recurringRevenue: 'high'
            },
            marketSize: '$240B mental health market',
            competition: 'Sensitive market with regulatory considerations',
            developmentComplexity: 'hard',
            timeToMarket: '9',
            score: 82,
            tags: ['ai', 'healthcare', 'mobile', 'consumer'],
            difficulty: 'hard',
            marketTiming: 'good',
            createdAt: new Date().toISOString()
          }
        ],
        message: 'Demo data - add OpenAI key for real AI-generated opportunities'
      }));
    }, 3000); // 3 second delay to show loading animation
  } else {
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`🚀 Minimal server running on http://localhost:${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

server.on('error', (err) => {
  console.error('Server error:', err);
});