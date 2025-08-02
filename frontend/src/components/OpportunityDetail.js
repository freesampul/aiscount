import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeftIcon, 
  StarIcon, 
  ClockIcon, 
  CurrencyDollarIcon,
  UserGroupIcon,
  CpuChipIcon,
  LightBulbIcon,
  TrendingUpIcon,
  ChartBarIcon,
  InformationCircleIcon,
  SparklesIcon,
  CodeBracketIcon,
  RocketLaunchIcon,
  BanknotesIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { apiService } from '../services/api';
import { localStorageService } from '../utils/localStorage';
import LoadingSpinner from './LoadingSpinner';

const OpportunityDetail = () => {
  const { ideaId } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showTooltip, setShowTooltip] = useState(null);

  useEffect(() => {
    loadOpportunityDetails();
  }, [ideaId]);

  const loadOpportunityDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load opportunity basic data
      const opportunitiesResponse = await apiService.getOpportunities();
      if (opportunitiesResponse.success) {
        const foundOpportunity = opportunitiesResponse.opportunities.find(
          opp => opp.id === ideaId
        );
        
        if (!foundOpportunity) {
          throw new Error('Opportunity not found');
        }
        
        setOpportunity(foundOpportunity);
        setIsFavorite(localStorageService.isFavorite(foundOpportunity.id));

        // Load detailed plan
        try {
          const planResponse = await apiService.getOpportunityPlan(ideaId);
          if (planResponse.success) {
            setPlan(planResponse.plan);
          }
        } catch (planError) {
          console.log('Plan not available:', planError.message);
          // Continue without plan - it's optional
        }
      }
    } catch (err) {
      console.error('Error loading opportunity:', err);
      setError(err.message || 'Failed to load opportunity details');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    if (isFavorite) {
      localStorageService.removeFavorite(opportunity.id);
      setIsFavorite(false);
    } else {
      localStorageService.addFavorite(opportunity.id);
      setIsFavorite(true);
    }
  };

  const getScoreConfig = (score) => {
    if (score >= 90) return { 
      color: 'text-accent-green', 
      bg: 'bg-accent-green/10', 
      border: 'border-accent-green/20',
      label: 'Excellent',
      description: 'Outstanding market opportunity with high success potential'
    };
    if (score >= 80) return { 
      color: 'text-accent-blue', 
      bg: 'bg-accent-blue/10', 
      border: 'border-accent-blue/20',
      label: 'Very Good',
      description: 'Strong opportunity with good market fit and growth potential'
    };
    if (score >= 70) return { 
      color: 'text-accent-orange', 
      bg: 'bg-accent-orange/10', 
      border: 'border-accent-orange/20',
      label: 'Good',
      description: 'Solid opportunity with moderate risk and reward balance'
    };
    if (score >= 60) return { 
      color: 'text-accent-purple', 
      bg: 'bg-accent-purple/10', 
      border: 'border-accent-purple/20',
      label: 'Fair',
      description: 'Decent opportunity but requires careful execution'
    };
    return { 
      color: 'text-accent-red', 
      bg: 'bg-accent-red/10', 
      border: 'border-accent-red/20',
      label: 'Poor',
      description: 'High-risk opportunity with significant challenges'
    };
  };

  const getDifficultyConfig = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': 
        return { 
          color: 'text-accent-green bg-accent-green/10 border-accent-green/20', 
          label: 'Easy',
          description: 'Simple to implement with existing technology and minimal resources'
        };
      case 'medium': 
        return { 
          color: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20', 
          label: 'Medium',
          description: 'Requires moderate technical expertise and development time'
        };
      case 'hard': 
        return { 
          color: 'text-accent-red bg-accent-red/10 border-accent-red/20', 
          label: 'Hard',
          description: 'Complex implementation requiring advanced skills and significant resources'
        };
      default: 
        return { 
          color: 'text-dark-400 bg-dark-800/50 border-dark-700/50', 
          label: 'Unknown',
          description: 'Difficulty level not assessed'
        };
    }
  };

  const getMarketTimingColor = (timing) => {
    switch (timing?.toLowerCase()) {
      case 'excellent': return 'text-accent-green';
      case 'good': return 'text-accent-blue';
      case 'fair': return 'text-accent-orange';
      default: return 'text-dark-400';
    }
  };

  const Tooltip = ({ children, content, position = 'top' }) => (
    <div className="relative group">
      {children}
      <div className={`absolute z-50 px-3 py-2 text-sm text-dark-100 bg-dark-800 border border-dark-700 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap ${
        position === 'top' ? '-top-12 left-1/2 transform -translate-x-1/2' :
        position === 'bottom' ? 'top-full left-1/2 transform -translate-x-1/2 mt-2' :
        position === 'left' ? 'right-full top-1/2 transform -translate-y-1/2 mr-2' :
        'left-full top-1/2 transform -translate-y-1/2 ml-2'
      }`}>
        {content}
        <div className={`absolute w-2 h-2 bg-dark-800 border-dark-700 transform rotate-45 ${
          position === 'top' ? 'top-full left-1/2 -translate-x-1/2 -mt-1 border-b border-r' :
          position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 -mb-1 border-t border-l' :
          position === 'left' ? 'left-full top-1/2 -translate-y-1/2 -ml-1 border-t border-r' :
          'right-full top-1/2 -translate-y-1/2 -mr-1 border-b border-l'
        }`} />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner message="Loading opportunity details..." detailed={false} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-accent-red/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <InformationCircleIcon className="w-8 h-8 text-accent-red" />
          </div>
          <h2 className="text-xl font-bold text-dark-100 mb-2">Error Loading Opportunity</h2>
          <p className="text-dark-400 mb-6">{error}</p>
          <Link to="/" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-dark-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <LightBulbIcon className="w-8 h-8 text-dark-400" />
          </div>
          <h2 className="text-xl font-bold text-dark-100 mb-2">Opportunity Not Found</h2>
          <p className="text-dark-400 mb-6">The requested startup opportunity could not be found.</p>
          <Link to="/" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const scoreConfig = getScoreConfig(opportunity.score);
  const difficultyConfig = getDifficultyConfig(opportunity.difficulty);

  return (
    <div className="relative min-h-screen">
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12">
        {/* Back Navigation */}
        <div className="mb-8">
          <Link 
            to="/" 
            className="inline-flex items-center space-x-2 text-dark-400 hover:text-brand-primary transition-colors duration-200"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Header */}
        <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1 pr-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center">
                  <LightBulbIcon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <span className="text-sm font-medium text-brand-accent uppercase tracking-wider">Startup Opportunity</span>
                  <div className="flex items-center space-x-2 mt-1">
                    <Tooltip content={scoreConfig.description}>
                      <div className={`px-3 py-1 rounded-full text-sm font-bold border ${scoreConfig.bg} ${scoreConfig.color} ${scoreConfig.border} cursor-help`}>
                        Score: {opportunity.score || 'N/A'}
                      </div>
                    </Tooltip>
                    <Tooltip content={difficultyConfig.description}>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium border ${difficultyConfig.color} cursor-help`}>
                        {difficultyConfig.label}
                      </div>
                    </Tooltip>
                  </div>
                </div>
              </div>
              <h1 className="text-4xl font-bold text-dark-100 mb-4 leading-tight">
                {opportunity.title}
              </h1>
              <p className="text-lg text-dark-300 leading-relaxed">
                {opportunity.problem}
              </p>
            </div>
            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-xl transition-all duration-200 ${
                isFavorite 
                  ? 'bg-accent-orange/20 text-accent-orange shadow-glow-sm' 
                  : 'bg-dark-800/50 text-dark-400 hover:bg-accent-orange/20 hover:text-accent-orange border border-dark-700/50'
              }`}
            >
              {isFavorite ? (
                <StarIconSolid className="w-6 h-6" />
              ) : (
                <StarIcon className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Key Metrics */}
          <div className="grid md:grid-cols-4 gap-6">
            <Tooltip content="Expected time from MVP to market launch based on complexity and resources">
              <div className="glass-effect rounded-lg p-4 border border-dark-700/50 cursor-help">
                <div className="flex items-center space-x-2 mb-2">
                  <ClockIcon className="w-5 h-5 text-brand-accent" />
                  <span className="text-sm font-medium text-dark-400">Time to Market</span>
                </div>
                <p className="text-xl font-bold text-dark-100">{opportunity.timeToMarket || 'N/A'} months</p>
              </div>
            </Tooltip>

            <Tooltip content={`Market readiness and timing for this opportunity: ${opportunity.marketTiming || 'Unknown'} indicates ${
              opportunity.marketTiming === 'excellent' ? 'perfect timing with high demand' :
              opportunity.marketTiming === 'good' ? 'favorable market conditions' :
              opportunity.marketTiming === 'fair' ? 'acceptable timing with some challenges' :
              'timing assessment not available'
            }`}>
              <div className="glass-effect rounded-lg p-4 border border-dark-700/50 cursor-help">
                <div className="flex items-center space-x-2 mb-2">
                  <ArrowTrendingUpIcon className={`w-5 h-5 ${getMarketTimingColor(opportunity.marketTiming)}`} />
                  <span className="text-sm font-medium text-dark-400">Market Timing</span>
                </div>
                <p className={`text-xl font-bold capitalize ${getMarketTimingColor(opportunity.marketTiming)}`}>
                  {opportunity.marketTiming || 'Unknown'}
                </p>
              </div>
            </Tooltip>

            <Tooltip content={`Total addressable market size for this opportunity: ${opportunity.marketSize || 'Size not specified'}`}>
              <div className="glass-effect rounded-lg p-4 border border-dark-700/50 cursor-help">
                <div className="flex items-center space-x-2 mb-2">
                  <ChartBarIcon className="w-5 h-5 text-accent-green" />
                  <span className="text-sm font-medium text-dark-400">Market Size</span>
                </div>
                <p className="text-lg font-bold text-dark-100">
                  {opportunity.marketSize || 'Not specified'}
                </p>
              </div>
            </Tooltip>

            <Tooltip content={`Revenue model: ${opportunity.monetization?.model || 'Not specified'} with pricing at ${opportunity.monetization?.pricing || 'TBD'}`}>
              <div className="glass-effect rounded-lg p-4 border border-dark-700/50 cursor-help">
                <div className="flex items-center space-x-2 mb-2">
                  <BanknotesIcon className="w-5 h-5 text-accent-green" />
                  <span className="text-sm font-medium text-dark-400">Revenue Model</span>
                </div>
                <p className="text-lg font-bold text-dark-100 capitalize">
                  {opportunity.monetization?.model || 'TBD'}
                </p>
              </div>
            </Tooltip>
          </div>
        </div>

        {/* Solution */}
        <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-brand-secondary/20 rounded-lg flex items-center justify-center">
              <SparklesIcon className="w-6 h-6 text-brand-secondary" />
            </div>
            <h2 className="text-2xl font-bold text-dark-100">Proposed Solution</h2>
          </div>
          <p className="text-lg text-dark-300 leading-relaxed">
            {opportunity.solution}
          </p>
        </div>

        {/* Target Audience */}
        {opportunity.targetAudience && (
          <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-accent-blue/20 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="w-6 h-6 text-accent-blue" />
              </div>
              <h2 className="text-2xl font-bold text-dark-100">Target Audience</h2>
            </div>
            <p className="text-lg text-dark-300 leading-relaxed">
              {opportunity.targetAudience}
            </p>
          </div>
        )}

        {/* AI Capabilities */}
        {opportunity.aiCapabilities && opportunity.aiCapabilities.length > 0 && (
          <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-brand-primary/20 rounded-lg flex items-center justify-center">
                <CpuChipIcon className="w-6 h-6 text-brand-primary" />
              </div>
              <h2 className="text-2xl font-bold text-dark-100">Required AI Capabilities</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {opportunity.aiCapabilities.map((capability, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded-lg font-medium"
                >
                  {capability}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Monetization Details */}
        {opportunity.monetization && (
          <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-accent-green/20 rounded-lg flex items-center justify-center">
                <CurrencyDollarIcon className="w-6 h-6 text-accent-green" />
              </div>
              <h2 className="text-2xl font-bold text-dark-100">Monetization Strategy</h2>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-dark-200 mb-2">Business Model</h3>
                <p className="text-dark-300 capitalize">{opportunity.monetization.model}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-dark-200 mb-2">Pricing Strategy</h3>
                <p className="text-dark-300">{opportunity.monetization.pricing}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-dark-200 mb-2">Revenue Potential</h3>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  opportunity.monetization.recurringRevenue === 'high' ? 'bg-accent-green/10 text-accent-green border border-accent-green/20' :
                  opportunity.monetization.recurringRevenue === 'medium' ? 'bg-accent-orange/10 text-accent-orange border border-accent-orange/20' :
                  'bg-accent-red/10 text-accent-red border border-accent-red/20'
                }`}>
                  {opportunity.monetization.recurringRevenue} recurring revenue potential
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Competition & Market Analysis */}
        {opportunity.competition && (
          <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-accent-orange/20 rounded-lg flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-accent-orange" />
              </div>
              <h2 className="text-2xl font-bold text-dark-100">Market Competition</h2>
            </div>
            <p className="text-lg text-dark-300 leading-relaxed">
              {opportunity.competition}
            </p>
          </div>
        )}

        {/* Development Plan */}
        {plan && (
          <div className="glass-effect rounded-2xl p-8 mb-8 border border-dark-700/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-brand-accent/20 rounded-lg flex items-center justify-center">
                <RocketLaunchIcon className="w-6 h-6 text-brand-accent" />
              </div>
              <h2 className="text-2xl font-bold text-dark-100">Development Roadmap</h2>
            </div>
            
            {plan.phases && plan.phases.map((phase, index) => (
              <div key={index} className="mb-6 last:mb-0">
                <h3 className="text-lg font-semibold text-dark-200 mb-3">
                  Phase {index + 1}: {phase.name}
                </h3>
                <p className="text-dark-300 mb-4">{phase.description}</p>
                
                {phase.tasks && (
                  <div className="space-y-2">
                    {phase.tasks.map((task, taskIndex) => (
                      <div key={taskIndex} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-brand-primary rounded-full"></div>
                        <span className="text-dark-300">{task}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tags */}
        {opportunity.tags && opportunity.tags.length > 0 && (
          <div className="glass-effect rounded-2xl p-8 border border-dark-700/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-dark-700/50 rounded-lg flex items-center justify-center">
                <CodeBracketIcon className="w-6 h-6 text-dark-400" />
              </div>
              <h2 className="text-2xl font-bold text-dark-100">Tags</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {opportunity.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-dark-800/50 text-dark-300 border border-dark-700/50 rounded-lg font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpportunityDetail;