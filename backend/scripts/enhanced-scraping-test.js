/**
 * Enhanced Scraping Test
 * 
 * More robust testing with alternative approaches and detailed debugging
 */

const webScrapingService = require('../services/webScrapingService');
const fs = require('fs').promises;
const path = require('path');

class EnhancedScrapingTest {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      tests: []
    };
  }

  async testWithDetailedLogging() {
    console.log('🔍 Enhanced Web Scraping Test with Debug Info\n');
    
    // Test each source with more detailed feedback
    await this.testHackerNewsDetailed();
    await this.testAlternativeApproaches();
    await this.saveDetailedResults();
  }

  async testHackerNewsDetailed() {
    try {
      console.log('📊 Detailed Hacker News Analysis...');
      
      const axios = require('axios');
      const cheerio = require('cheerio');
      
      const response = await axios.get('https://news.ycombinator.com/');
      const $ = cheerio.load(response.data);
      
      console.log(`✅ Successfully loaded Hacker News page (${response.data.length} chars)`);
      
      const allStories = [];
      const aiRelatedStories = [];
      
      $('.athing').each((index, element) => {
        if (index >= 20) return false; // Check top 20
        
        const titleElement = $(element).find('.titleline > a');
        const title = titleElement.text();
        const url = titleElement.attr('href');
        const id = $(element).attr('id');
        
        if (title) {
          allStories.push({ id, title, url });
          
          const isAIRelated = title.toLowerCase().includes('ai') || 
                             title.toLowerCase().includes('artificial intelligence') ||
                             title.toLowerCase().includes('machine learning') ||
                             title.toLowerCase().includes('startup') ||
                             title.toLowerCase().includes('llm') ||
                             title.toLowerCase().includes('gpt') ||
                             title.toLowerCase().includes('neural');
          
          if (isAIRelated) {
            aiRelatedStories.push({
              id, title, url,
              keywords: this.extractKeywords(title)
            });
          }
        }
      });
      
      console.log(`📈 Found ${allStories.length} total stories`);
      console.log(`🤖 Found ${aiRelatedStories.length} AI/startup related stories`);
      
      if (aiRelatedStories.length > 0) {
        console.log('\n🎯 AI/Startup Stories Found:');
        aiRelatedStories.forEach((story, i) => {
          console.log(`   ${i+1}. ${story.title}`);
          console.log(`      Keywords: ${story.keywords.join(', ')}`);
        });
      }
      
      // Sample of all titles for debugging
      console.log('\n📝 Sample of all story titles:');
      allStories.slice(0, 10).forEach((story, i) => {
        console.log(`   ${i+1}. ${story.title}`);
      });
      
      this.results.tests.push({
        source: 'HackerNews',
        totalStories: allStories.length,
        aiRelatedStories: aiRelatedStories.length,
        sampleData: aiRelatedStories,
        allTitles: allStories.map(s => s.title)
      });
      
    } catch (error) {
      console.error('❌ Error in detailed HN test:', error.message);
    }
  }

  extractKeywords(title) {
    const keywords = [];
    const aiTerms = ['ai', 'artificial intelligence', 'machine learning', 'ml', 'neural', 'gpt', 'llm', 'openai', 'chatgpt'];
    const startupTerms = ['startup', 'company', 'launch', 'funding', 'vc', 'investment', 'entrepreneur'];
    
    const lowerTitle = title.toLowerCase();
    
    aiTerms.forEach(term => {
      if (lowerTitle.includes(term)) keywords.push(term);
    });
    
    startupTerms.forEach(term => {
      if (lowerTitle.includes(term)) keywords.push(term);
    });
    
    return keywords;
  }

  async testAlternativeApproaches() {
    console.log('\n🔄 Testing Alternative Data Sources...');
    
    // Test RSS feeds as alternative
    await this.testRSSFeeds();
    
    // Test API endpoints
    await this.testAPIEndpoints();
  }

  async testRSSFeeds() {
    try {
      console.log('📡 Testing RSS Feeds...');
      
      const axios = require('axios');
      
      // Hacker News RSS
      const hnRss = await axios.get('https://hnrss.org/newest?q=AI+OR+artificial+intelligence+OR+startup');
      console.log(`✅ HN RSS: ${hnRss.data.length} chars received`);
      
      // Extract items from RSS
      const cheerio = require('cheerio');
      const $ = cheerio.load(hnRss.data, { xmlMode: true });
      
      const rssItems = [];
      $('item').each((i, elem) => {
        if (i < 10) { // Limit to 10
          const title = $(elem).find('title').text();
          const link = $(elem).find('link').text();
          const description = $(elem).find('description').text();
          
          rssItems.push({ title, link, description });
        }
      });
      
      console.log(`📊 RSS Items found: ${rssItems.length}`);
      rssItems.forEach((item, i) => {
        console.log(`   ${i+1}. ${item.title}`);
      });
      
      this.results.tests.push({
        source: 'HackerNews_RSS',
        method: 'RSS Feed',
        itemsFound: rssItems.length,
        data: rssItems
      });
      
    } catch (error) {
      console.log(`⚠️  RSS test failed: ${error.message}`);
    }
  }

  async testAPIEndpoints() {
    try {
      console.log('🔌 Testing API Endpoints...');
      
      const axios = require('axios');
      
      // HN API test
      const topStories = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json');
      console.log(`✅ HN API: Got ${topStories.data.length} story IDs`);
      
      // Get details for first 5 stories
      const storyDetails = [];
      for (let i = 0; i < Math.min(5, topStories.data.length); i++) {
        const storyId = topStories.data[i];
        const story = await axios.get(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
        
        if (story.data && story.data.title) {
          const title = story.data.title;
          const isRelevant = title.toLowerCase().includes('ai') || 
                           title.toLowerCase().includes('startup') ||
                           title.toLowerCase().includes('machine learning');
          
          storyDetails.push({
            id: storyId,
            title,
            url: story.data.url,
            score: story.data.score,
            isRelevant
          });
        }
        
        // Small delay to be respectful
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const relevantStories = storyDetails.filter(s => s.isRelevant);
      console.log(`🎯 Relevant stories via API: ${relevantStories.length}/${storyDetails.length}`);
      
      relevantStories.forEach(story => {
        console.log(`   • ${story.title} (Score: ${story.score})`);
      });
      
      this.results.tests.push({
        source: 'HackerNews_API',
        method: 'Firebase API',
        totalChecked: storyDetails.length,
        relevantFound: relevantStories.length,
        data: relevantStories
      });
      
    } catch (error) {
      console.log(`⚠️  API test failed: ${error.message}`);
    }
  }

  async saveDetailedResults() {
    const outputDir = path.join(__dirname, '../verification-output');
    await fs.mkdir(outputDir, { recursive: true });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = path.join(outputDir, `enhanced-scraping-test-${timestamp}.json`);
    
    await fs.writeFile(filename, JSON.stringify(this.results, null, 2));
    console.log(`\n💾 Enhanced test results saved to: ${filename}`);
    
    // Generate summary
    console.log('\n📊 ENHANCED TEST SUMMARY:');
    this.results.tests.forEach(test => {
      console.log(`\n🔍 ${test.source} (${test.method || 'Web Scraping'}):`);
      if (test.totalStories) console.log(`   Total Stories: ${test.totalStories}`);
      if (test.aiRelatedStories !== undefined) console.log(`   AI/Startup Related: ${test.aiRelatedStories}`);
      if (test.itemsFound) console.log(`   Items Found: ${test.itemsFound}`);
      if (test.relevantFound !== undefined) console.log(`   Relevant: ${test.relevantFound}/${test.totalChecked}`);
    });
  }
}

// Run if called directly
if (require.main === module) {
  const test = new EnhancedScrapingTest();
  test.testWithDetailedLogging()
    .then(() => {
      console.log('\n🎉 Enhanced testing complete!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Enhanced test failed:', error);
      process.exit(1);
    });
}

module.exports = EnhancedScrapingTest;