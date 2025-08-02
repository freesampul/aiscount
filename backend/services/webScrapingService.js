const axios = require('axios');
const cheerio = require('cheerio');

class WebScrapingService {
  constructor() {
    this.scrapeDelay = parseInt(process.env.SCRAPING_DELAY) || 2000;
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async scrapeHackerNews() {
    try {
      console.log('🔍 Scraping Hacker News...');
      const response = await axios.get('https://news.ycombinator.com/');
      const $ = cheerio.load(response.data);
      
      const stories = [];
      $('.athing').each((index, element) => {
        if (index >= 10) return false; // Limit to top 10 stories
        
        const titleElement = $(element).find('.titleline > a');
        const title = titleElement.text();
        const url = titleElement.attr('href');
        const id = $(element).attr('id');
        
        if (title && title.toLowerCase().includes('ai') || 
            title.toLowerCase().includes('artificial intelligence') ||
            title.toLowerCase().includes('machine learning') ||
            title.toLowerCase().includes('startup')) {
          stories.push({
            id,
            title,
            url: url?.startsWith('http') ? url : `https://news.ycombinator.com/${url}`,
            source: 'Hacker News',
            scrapedAt: new Date().toISOString()
          });
        }
      });

      await this.delay(this.scrapeDelay);
      return stories;
    } catch (error) {
      console.error('Error scraping Hacker News:', error.message);
      return [];
    }
  }

  async scrapeProductHunt() {
    try {
      console.log('🔍 Scraping Product Hunt...');
      // Note: Product Hunt requires authentication for API access
      // This is a simplified example - you'd need to use their API
      const response = await axios.get('https://www.producthunt.com/', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      const products = [];
      
      // This is a basic scraper - Product Hunt's structure may change
      $('[data-test="post-item"]').each((index, element) => {
        if (index >= 5) return false; // Limit to top 5
        
        const title = $(element).find('h3').text().trim();
        const description = $(element).find('span').first().text().trim();
        
        if (title && (description.toLowerCase().includes('ai') || 
                     description.toLowerCase().includes('artificial intelligence') ||
                     title.toLowerCase().includes('ai'))) {
          products.push({
            title,
            description,
            source: 'Product Hunt',
            scrapedAt: new Date().toISOString()
          });
        }
      });

      await this.delay(this.scrapeDelay);
      return products;
    } catch (error) {
      console.error('Error scraping Product Hunt:', error.message);
      return [];
    }
  }

  async scrapeTechCrunch() {
    try {
      console.log('🔍 Scraping TechCrunch...');
      const response = await axios.get('https://techcrunch.com/category/artificial-intelligence/');
      const $ = cheerio.load(response.data);
      
      const articles = [];
      $('.post-block').each((index, element) => {
        if (index >= 5) return false; // Limit to top 5 articles
        
        const titleElement = $(element).find('.post-block__title__link');
        const title = titleElement.text().trim();
        const url = titleElement.attr('href');
        const excerpt = $(element).find('.post-block__content').text().trim();
        
        if (title) {
          articles.push({
            title,
            url,
            excerpt,
            source: 'TechCrunch',
            scrapedAt: new Date().toISOString()
          });
        }
      });

      await this.delay(this.scrapeDelay);
      return articles;
    } catch (error) {
      console.error('Error scraping TechCrunch:', error.message);
      return [];
    }
  }

  async performGoogleSearch(query) {
    try {
      console.log(`🔍 Performing Google search for: ${query}`);
      
      // Note: This is a basic implementation
      // For production, consider using Google's Custom Search API
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query + ' AI startup opportunities')}`;
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      const results = [];
      
      $('.g').each((index, element) => {
        if (index >= 5) return false;
        
        const titleElement = $(element).find('h3');
        const linkElement = $(element).find('a').first();
        const snippetElement = $(element).find('.VwiC3b');
        
        const title = titleElement.text();
        const url = linkElement.attr('href');
        const snippet = snippetElement.text();
        
        if (title && url) {
          results.push({
            title,
            url,
            snippet,
            query,
            source: 'Google Search',
            scrapedAt: new Date().toISOString()
          });
        }
      });

      await this.delay(this.scrapeDelay);
      return results;
    } catch (error) {
      console.error('Error performing Google search:', error.message);
      return [];
    }
  }

  async scrapeAllSources() {
    try {
      console.log('🚀 Starting comprehensive market research...');
      
      const [hackerNews, productHunt, techCrunch, googleResults] = await Promise.all([
        this.scrapeHackerNews(),
        this.scrapeProductHunt(),
        this.scrapeTechCrunch(),
        this.performGoogleSearch('AI market gaps 2024')
      ]);

      return {
        hackerNews,
        productHunt,
        techCrunch,
        googleResults,
        totalItems: hackerNews.length + productHunt.length + techCrunch.length + googleResults.length,
        scrapedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error in comprehensive scraping:', error);
      throw error;
    }
  }
}

module.exports = new WebScrapingService();