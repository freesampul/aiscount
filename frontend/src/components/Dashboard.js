import React, { useState, useEffect } from 'react';
import { 
  ArrowPathIcon, 
  MagnifyingGlassIcon, 
  ChartBarIcon,
  AdjustmentsHorizontalIcon,
  FunnelIcon,
  SparklesIcon 
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';
import OpportunityCard from './OpportunityCard';
import LoadingSpinner from './LoadingSpinner';
import MarketSummary from './MarketSummary';

const Dashboard = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [marketAnalysis, setMarketAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('score');
  const [filterTags, setFilterTags] = useState([]);

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async (forceRefresh = false) => {
    try {
      setLoading(!forceRefresh);
      setRefreshing(forceRefresh);
      setError(null);

      const response = await apiService.getOpportunities(forceRefresh);
      
      if (response.success) {
        setOpportunities(response.opportunities || []);
        setMarketAnalysis(response.marketAnalysis);
      } else {
        throw new Error(response.error || 'Failed to load opportunities');
      }
    } catch (err) {
      console.error('Error loading opportunities:', err);
      setError(err.message || 'Failed to load opportunities');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadOpportunities(true);
  };

  // Filter and sort opportunities
  const filteredOpportunities = opportunities
    .filter(opportunity => {
      const matchesSearch = searchTerm === '' || 
        opportunity.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opportunity.problem?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opportunity.solution?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTags = filterTags.length === 0 || 
        (opportunity.tags && filterTags.some(tag => opportunity.tags.includes(tag)));
      
      return matchesSearch && matchesTags;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return (b.score || 0) - (a.score || 0);
        case 'timeToMarket':
          return parseInt(a.timeToMarket || '12') - parseInt(b.timeToMarket || '12');
        case 'difficulty':
          const difficultyOrder = { 'easy': 1, 'medium': 2, 'hard': 3 };
          return (difficultyOrder[a.difficulty] || 2) - (difficultyOrder[b.difficulty] || 2);
        default:
          return 0;
      }
    });

  // Get unique tags for filter
  const allTags = [...new Set(opportunities.flatMap(opp => opp.tags || []))];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner
          message="Discovering cutting-edge startup opportunities..."
          detailed={true}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-dark-800/50 border border-dark-700/50 rounded-full px-4 py-2 mb-6">
            <SparklesIcon className="w-4 h-4 text-brand-accent" />
            <span className="text-sm text-dark-300">AI-Generated Market Intelligence</span>
          </div>
          <h1 className="text-5xl font-bold mb-6">
            <span className="gradient-text">Discover Tomorrow's</span>
            <br />
            <span className="text-dark-100">Startup Opportunities</span>
          </h1>
          <p className="text-xl text-dark-300 max-w-3xl mx-auto leading-relaxed">
            Leverage advanced AI to uncover hidden market gaps, analyze trends, and identify high-potential startup opportunities in real-time.
          </p>
        </div>

        {/* Market Summary */}
        {marketAnalysis && (
          <div className="mb-12">
            <MarketSummary analysis={marketAnalysis} />
          </div>
        )}

        {/* Market Analysis Status */}
        {!marketAnalysis && opportunities.length === 0 && !loading && (
          <div className="mb-8 p-6 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <h3 className="text-blue-400 font-semibold mb-2">Market Analysis Ready</h3>
            <p className="text-blue-300 text-sm mb-3">
              Click refresh to discover fresh startup opportunities with AI-powered market analysis.
            </p>
            <button 
              onClick={() => loadOpportunities(true)}
              disabled={refreshing}
              className="px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded text-blue-300 hover:bg-blue-500/30 transition-all duration-200 disabled:opacity-50"
            >
              {refreshing ? 'Analyzing Market...' : 'Start Market Analysis'}
            </button>
          </div>
        )}

        {/* Controls Section */}
        <div className="glass-effect rounded-2xl p-6 mb-8 border border-dark-700/50">
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
            
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-400" />
              <input
                type="text"
                placeholder="Search opportunities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-dark-800/50 border border-dark-700/50 rounded-xl text-dark-100 placeholder-dark-400 focus:outline-none focus:border-brand-primary/50 focus:ring-2 focus:ring-brand-primary/20 transition-all duration-200"
              />
            </div>

            {/* Sort & Filter */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <AdjustmentsHorizontalIcon className="w-5 h-5 text-dark-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-dark-800/50 border border-dark-700/50 rounded-lg px-4 py-2 text-dark-100 focus:outline-none focus:border-brand-primary/50 transition-colors"
                >
                  <option value="score">Highest Score</option>
                  <option value="timeToMarket">Fastest to Market</option>
                  <option value="difficulty">Easiest First</option>
                </select>
              </div>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowPathIcon className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* Tag Filters */}
          {allTags.length > 0 && (
            <div className="mt-6 pt-6 border-t border-dark-700/50">
              <div className="flex items-center space-x-2 mb-3">
                <FunnelIcon className="w-4 h-4 text-dark-400" />
                <span className="text-sm text-dark-400">Filter by tags:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => {
                      setFilterTags(prev => 
                        prev.includes(tag) 
                          ? prev.filter(t => t !== tag)
                          : [...prev, tag]
                      );
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      filterTags.includes(tag)
                        ? 'bg-brand-primary text-white shadow-glow-sm'
                        : 'bg-dark-800/50 text-dark-300 border border-dark-700/50 hover:border-brand-primary/50 hover:text-brand-primary'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="glass-effect border-l-4 border-accent-red rounded-lg p-6 mb-8">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-accent-red/20 rounded-full flex items-center justify-center">
                  <span className="text-accent-red text-sm">!</span>
                </div>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-dark-100">Error loading opportunities</h3>
                <p className="text-sm text-dark-300 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Opportunities Grid */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-dark-100">
              Startup Opportunities
              <span className="ml-3 text-lg text-dark-400">({filteredOpportunities.length})</span>
            </h2>
            
            {filteredOpportunities.length > 0 && (
              <div className="flex items-center space-x-2 text-sm text-dark-400">
                <ChartBarIcon className="w-4 h-4" />
                <span>Sorted by {sortBy.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
              </div>
            )}
          </div>

          {filteredOpportunities.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-dark-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <MagnifyingGlassIcon className="w-8 h-8 text-dark-400" />
              </div>
              <h3 className="text-lg font-medium text-dark-200 mb-2">No opportunities found</h3>
              <p className="text-dark-400">
                {searchTerm || filterTags.length > 0 
                  ? 'Try adjusting your search or filters'
                  : 'Check back soon for new opportunities'
                }
              </p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {filteredOpportunities.map((opportunity, index) => (
                <div key={opportunity.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <OpportunityCard opportunity={opportunity} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Refresh Loading Overlay */}
      {refreshing && (
        <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm flex items-center justify-center z-50">
          <LoadingSpinner
            message="Refreshing market data..."
            detailed={true}
          />
        </div>
      )}
    </div>
  );
};

export default Dashboard;