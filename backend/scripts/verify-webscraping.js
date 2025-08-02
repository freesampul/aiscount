/**
 * Web Scraping Verification Tool
 * 
 * Comprehensive testing and verification of web scraping and data gathering
 * for startup potential analysis. Outputs detailed results to files.
 */

const fs = require('fs').promises;
const path = require('path');
const webScrapingService = require('../services/webScrapingService');
const dataProcessingService = require('../services/dataProcessingService');

class WebScrapingVerifier {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      testSummary: {
        totalTests: 0,
        passed: 0,
        failed: 0,
        warnings: 0
      },
      individualTests: [],
      scrapedData: {},
      fullPipelineTest: null,
      performance: {},
      errors: []
    };
    
    this.outputDir = path.join(__dirname, '../verification-output');
  }

  async ensureOutputDir() {
    try {
      await fs.mkdir(this.outputDir, { recursive: true });
    } catch (error) {
      console.error('Error creating output directory:', error);
    }
  }

  logTest(testName, status, details = {}, data = null) {
    const test = {
      name: testName,
      status, // 'PASS', 'FAIL', 'WARN'
      timestamp: new Date().toISOString(),
      details,
      data: data ? (typeof data === 'object' ? JSON.stringify(data, null, 2) : data) : null
    };

    this.results.individualTests.push(test);
    this.results.testSummary.totalTests++;
    
    if (status === 'PASS') this.results.testSummary.passed++;
    else if (status === 'FAIL') this.results.testSummary.failed++;
    else if (status === 'WARN') this.results.testSummary.warnings++;

    // Console output with colors
    const statusIcon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
    console.log(`${statusIcon} ${testName}: ${details.message || status}`);
    
    if (details.duration) {
      console.log(`   ⏱️  Duration: ${details.duration}ms`);
    }
    
    if (details.itemCount) {
      console.log(`   📊 Items: ${details.itemCount}`);
    }
  }

  async testHackerNews() {
    const startTime = Date.now();
    
    try {
      console.log('\n🔍 Testing Hacker News Scraping...');
      const stories = await webScrapingService.scrapeHackerNews();
      const duration = Date.now() - startTime;

      if (stories.length === 0) {
        this.logTest('Hacker News Scraping', 'WARN', {
          message: 'No AI/startup stories found',
          duration,
          itemCount: 0
        });
      } else {
        this.logTest('Hacker News Scraping', 'PASS', {
          message: `Successfully scraped ${stories.length} relevant stories`,
          duration,
          itemCount: stories.length,
          sampleTitles: stories.slice(0, 3).map(s => s.title)
        }, stories);
      }

      this.results.scrapedData.hackerNews = stories;
      return stories;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logTest('Hacker News Scraping', 'FAIL', {
        message: `Error: ${error.message}`,
        duration
      });
      this.results.errors.push({ source: 'HackerNews', error: error.message });
      return [];
    }
  }

  async testProductHunt() {
    const startTime = Date.now();
    
    try {
      console.log('\n🔍 Testing Product Hunt Scraping...');
      const products = await webScrapingService.scrapeProductHunt();
      const duration = Date.now() - startTime;

      if (products.length === 0) {
        this.logTest('Product Hunt Scraping', 'WARN', {
          message: 'No AI products found (this may be normal due to site structure)',
          duration,
          itemCount: 0
        });
      } else {
        this.logTest('Product Hunt Scraping', 'PASS', {
          message: `Successfully scraped ${products.length} AI products`,
          duration,
          itemCount: products.length,
          sampleTitles: products.slice(0, 3).map(p => p.title)
        }, products);
      }

      this.results.scrapedData.productHunt = products;
      return products;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logTest('Product Hunt Scraping', 'FAIL', {
        message: `Error: ${error.message}`,
        duration
      });
      this.results.errors.push({ source: 'ProductHunt', error: error.message });
      return [];
    }
  }

  async testTechCrunch() {
    const startTime = Date.now();
    
    try {
      console.log('\n🔍 Testing TechCrunch Scraping...');
      const articles = await webScrapingService.scrapeTechCrunch();
      const duration = Date.now() - startTime;

      if (articles.length === 0) {
        this.logTest('TechCrunch Scraping', 'WARN', {
          message: 'No AI articles found',
          duration,
          itemCount: 0
        });
      } else {
        this.logTest('TechCrunch Scraping', 'PASS', {
          message: `Successfully scraped ${articles.length} AI articles`,
          duration,
          itemCount: articles.length,
          sampleTitles: articles.slice(0, 3).map(a => a.title)
        }, articles);
      }

      this.results.scrapedData.techCrunch = articles;
      return articles;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logTest('TechCrunch Scraping', 'FAIL', {
        message: `Error: ${error.message}`,
        duration
      });
      this.results.errors.push({ source: 'TechCrunch', error: error.message });
      return [];
    }
  }

  async testGoogleSearch() {
    const startTime = Date.now();
    
    try {
      console.log('\n🔍 Testing Google Search...');
      const results = await webScrapingService.performGoogleSearch('AI market gaps 2024');
      const duration = Date.now() - startTime;

      if (results.length === 0) {
        this.logTest('Google Search', 'WARN', {
          message: 'No search results found (may be blocked by Google)',
          duration,
          itemCount: 0
        });
      } else {
        this.logTest('Google Search', 'PASS', {
          message: `Successfully retrieved ${results.length} search results`,
          duration,
          itemCount: results.length,
          sampleTitles: results.slice(0, 3).map(r => r.title)
        }, results);
      }

      this.results.scrapedData.googleSearch = results;
      return results;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logTest('Google Search', 'FAIL', {
        message: `Error: ${error.message}`,
        duration
      });
      this.results.errors.push({ source: 'GoogleSearch', error: error.message });
      return [];
    }
  }

  async testFullPipeline() {
    const startTime = Date.now();
    
    try {
      console.log('\n🚀 Testing Full Data Processing Pipeline...');
      
      // Test the complete pipeline (without OpenAI to avoid costs)
      const scrapedData = await webScrapingService.scrapeAllSources();
      const duration = Date.now() - startTime;

      const totalItems = scrapedData.totalItems || 0;
      
      if (totalItems === 0) {
        this.logTest('Full Pipeline Test', 'WARN', {
          message: 'Pipeline completed but no data was scraped from any source',
          duration,
          totalSources: 4,
          totalItems
        });
      } else {
        this.logTest('Full Pipeline Test', 'PASS', {
          message: `Pipeline successfully scraped data from multiple sources`,
          duration,
          totalSources: 4,
          totalItems,
          breakdown: {
            hackerNews: scrapedData.hackerNews?.length || 0,
            productHunt: scrapedData.productHunt?.length || 0,
            techCrunch: scrapedData.techCrunch?.length || 0,
            googleResults: scrapedData.googleResults?.length || 0
          }
        }, scrapedData);
      }

      this.results.fullPipelineTest = {
        success: true,
        duration,
        totalItems,
        data: scrapedData
      };

      return scrapedData;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logTest('Full Pipeline Test', 'FAIL', {
        message: `Pipeline error: ${error.message}`,
        duration
      });
      
      this.results.fullPipelineTest = {
        success: false,
        duration,
        error: error.message
      };
      
      this.results.errors.push({ source: 'FullPipeline', error: error.message });
      return null;
    }
  }

  async testDataQuality(data) {
    console.log('\n🔍 Testing Data Quality...');
    
    const qualityTests = [];
    
    // Test data structure
    const hasValidStructure = data && typeof data === 'object';
    qualityTests.push({
      name: 'Data Structure',
      passed: hasValidStructure,
      details: hasValidStructure ? 'Valid object structure' : 'Invalid or missing data structure'
    });

    if (hasValidStructure) {
      // Test each source
      const sources = ['hackerNews', 'productHunt', 'techCrunch', 'googleResults'];
      
      sources.forEach(source => {
        const sourceData = data[source];
        const isArray = Array.isArray(sourceData);
        const hasItems = isArray && sourceData.length > 0;
        
        qualityTests.push({
          name: `${source} Data`,
          passed: isArray,
          details: isArray ? 
            (hasItems ? `${sourceData.length} items found` : 'Empty array (may be normal)') : 
            'Not an array or missing'
        });

        // Test data item structure
        if (hasItems) {
          const firstItem = sourceData[0];
          const hasRequiredFields = firstItem.title && firstItem.source && firstItem.scrapedAt;
          
          qualityTests.push({
            name: `${source} Item Structure`,
            passed: hasRequiredFields,
            details: hasRequiredFields ? 
              'Items have required fields (title, source, scrapedAt)' : 
              'Items missing required fields'
          });
        }
      });
    }

    const passedTests = qualityTests.filter(t => t.passed).length;
    const totalTests = qualityTests.length;
    
    this.logTest('Data Quality Assessment', 
      passedTests === totalTests ? 'PASS' : passedTests > totalTests / 2 ? 'WARN' : 'FAIL',
      {
        message: `${passedTests}/${totalTests} quality tests passed`,
        tests: qualityTests
      }
    );
  }

  async generateReport() {
    const reportData = {
      ...this.results,
      summary: {
        testsPassed: this.results.testSummary.passed,
        testsTotal: this.results.testSummary.totalTests,
        successRate: `${Math.round((this.results.testSummary.passed / this.results.testSummary.totalTests) * 100)}%`,
        totalItemsScraped: Object.values(this.results.scrapedData).reduce((total, arr) => {
          return total + (Array.isArray(arr) ? arr.length : 0);
        }, 0),
        sourcesWorking: Object.entries(this.results.scrapedData).filter(([key, arr]) => 
          Array.isArray(arr) && arr.length > 0
        ).length,
        totalSources: 4
      }
    };

    return reportData;
  }

  async saveResults() {
    await this.ensureOutputDir();
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Save detailed JSON report
    const jsonFile = path.join(this.outputDir, `webscraping-verification-${timestamp}.json`);
    await fs.writeFile(jsonFile, JSON.stringify(await this.generateReport(), null, 2));
    
    // Save human-readable report
    const txtFile = path.join(this.outputDir, `webscraping-report-${timestamp}.txt`);
    await fs.writeFile(txtFile, await this.generateTextReport());
    
    // Save scraped data samples
    const dataFile = path.join(this.outputDir, `scraped-data-samples-${timestamp}.json`);
    await fs.writeFile(dataFile, JSON.stringify(this.results.scrapedData, null, 2));
    
    console.log(`\n📁 Results saved to:`);
    console.log(`   JSON Report: ${jsonFile}`);
    console.log(`   Text Report: ${txtFile}`);
    console.log(`   Data Samples: ${dataFile}`);
    
    return { jsonFile, txtFile, dataFile };
  }

  async generateTextReport() {
    const report = await this.generateReport();
    
    let text = `
# WEB SCRAPING VERIFICATION REPORT
Generated: ${report.timestamp}

## SUMMARY
- Tests Passed: ${report.summary.testsPassed}/${report.summary.testsTotal} (${report.summary.successRate})
- Total Items Scraped: ${report.summary.totalItemsScraped}
- Sources Working: ${report.summary.sourcesWorking}/${report.summary.totalSources}
- Errors Encountered: ${report.errors.length}

## INDIVIDUAL TEST RESULTS
`;

    report.individualTests.forEach(test => {
      const status = test.status === 'PASS' ? '✅' : test.status === 'FAIL' ? '❌' : '⚠️';
      text += `\n${status} ${test.name}`;
      if (test.details.message) text += `\n   ${test.details.message}`;
      if (test.details.duration) text += `\n   Duration: ${test.details.duration}ms`;
      if (test.details.itemCount !== undefined) text += `\n   Items: ${test.details.itemCount}`;
      if (test.details.sampleTitles) {
        text += `\n   Sample Titles:`;
        test.details.sampleTitles.forEach(title => text += `\n     - ${title}`);
      }
      text += `\n`;
    });

    if (report.errors.length > 0) {
      text += `\n## ERRORS ENCOUNTERED\n`;
      report.errors.forEach((error, index) => {
        text += `\n${index + 1}. ${error.source}: ${error.error}`;
      });
    }

    text += `\n## DATA SOURCES BREAKDOWN\n`;
    Object.entries(report.scrapedData).forEach(([source, data]) => {
      const count = Array.isArray(data) ? data.length : 0;
      text += `\n- ${source}: ${count} items`;
    });

    if (report.fullPipelineTest) {
      text += `\n## FULL PIPELINE TEST\n`;
      text += `- Success: ${report.fullPipelineTest.success ? 'Yes' : 'No'}`;
      text += `\n- Duration: ${report.fullPipelineTest.duration}ms`;
      if (report.fullPipelineTest.totalItems) {
        text += `\n- Total Items: ${report.fullPipelineTest.totalItems}`;
      }
    }

    text += `\n\n## RECOMMENDATIONS\n`;
    
    if (report.summary.sourcesWorking < 2) {
      text += `\n⚠️  Only ${report.summary.sourcesWorking} source(s) working. Consider:`;
      text += `\n   - Checking network connectivity`;
      text += `\n   - Updating scraping selectors if sites changed`;
      text += `\n   - Adding User-Agent headers`;
    }
    
    if (report.errors.length > 0) {
      text += `\n⚠️  ${report.errors.length} error(s) found. Review error details above.`;
    }
    
    if (report.summary.totalItemsScraped === 0) {
      text += `\n❌ No data scraped. This could indicate:`;
      text += `\n   - Network issues`;
      text += `\n   - Sites blocking requests`;
      text += `\n   - Changes in website structure`;
      text += `\n   - Need for authentication/API keys`;
    } else {
      text += `\n✅ Scraping is functional with ${report.summary.totalItemsScraped} items collected.`;
    }

    return text;
  }

  async runAllTests() {
    console.log('🚀 Starting Web Scraping Verification...\n');
    
    const overallStart = Date.now();
    
    // Run individual source tests
    await this.testHackerNews();
    await this.testProductHunt();
    await this.testTechCrunch();
    await this.testGoogleSearch();
    
    // Run full pipeline test
    const pipelineData = await this.testFullPipeline();
    
    // Test data quality
    if (pipelineData) {
      await this.testDataQuality(pipelineData);
    }
    
    const totalDuration = Date.now() - overallStart;
    this.results.performance.totalDuration = totalDuration;
    
    console.log(`\n⏱️  Total verification time: ${totalDuration}ms`);
    
    // Save results
    const files = await this.saveResults();
    
    // Final summary
    const { testSummary } = this.results;
    console.log(`\n📊 FINAL SUMMARY:`);
    console.log(`   ✅ Passed: ${testSummary.passed}`);
    console.log(`   ⚠️  Warnings: ${testSummary.warnings}`);
    console.log(`   ❌ Failed: ${testSummary.failed}`);
    console.log(`   📈 Success Rate: ${Math.round((testSummary.passed / testSummary.totalTests) * 100)}%`);
    
    return files;
  }
}

// Run verification if called directly
if (require.main === module) {
  const verifier = new WebScrapingVerifier();
  verifier.runAllTests()
    .then((files) => {
      console.log('\n🎉 Verification complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Verification failed:', error);
      process.exit(1);
    });
}

module.exports = WebScrapingVerifier;