import React from 'react';
import { Link } from 'react-router-dom';
import { 
  StarIcon, 
  ClockIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon,
  LightBulbIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  CpuChipIcon,
  ArrowTopRightOnSquareIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { localStorageService } from '../utils/localStorage';

const OpportunityCard = ({ opportunity }) => {
  const [isFavorite, setIsFavorite] = React.useState(false);

  React.useEffect(() => {
    setIsFavorite(localStorageService.isFavorite(opportunity.id));
  }, [opportunity.id]);

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isFavorite) {
      localStorageService.removeFavorite(opportunity.id);
      setIsFavorite(false);
    } else {
      localStorageService.addFavorite(opportunity.id);
      setIsFavorite(true);
    }
  };

  const getDifficultyConfig = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': 
        return { 
          color: 'text-accent-green bg-accent-green/10 border-accent-green/20', 
          label: 'Easy',
          icon: '🟢',
          description: 'Simple to implement with existing technology'
        };
      case 'medium': 
        return { 
          color: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20', 
          label: 'Medium',
          icon: '🟡',
          description: 'Requires moderate technical expertise'
        };
      case 'hard': 
        return { 
          color: 'text-accent-red bg-accent-red/10 border-accent-red/20', 
          label: 'Hard',
          icon: '🔴',
          description: 'Complex implementation requiring advanced skills'
        };
      default: 
        return { 
          color: 'text-dark-400 bg-dark-800/50 border-dark-700/50', 
          label: 'Unknown',
          icon: '⚪',
          description: 'Difficulty level not assessed'
        };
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
      description: 'Strong opportunity with good market fit'
    };
    if (score >= 70) return { 
      color: 'text-accent-orange', 
      bg: 'bg-accent-orange/10', 
      border: 'border-accent-orange/20',
      label: 'Good',
      description: 'Solid opportunity with moderate risk'
    };
    if (score >= 60) return { 
      color: 'text-accent-purple', 
      bg: 'bg-accent-purple/10', 
      border: 'border-accent-purple/20',
      label: 'Fair',
      description: 'Decent opportunity requiring careful execution'
    };
    return { 
      color: 'text-accent-red', 
      bg: 'bg-accent-red/10', 
      border: 'border-accent-red/20',
      label: 'Poor',
      description: 'High-risk opportunity with significant challenges'
    };
  };

  const getMarketTimingConfig = (timing) => {
    switch (timing?.toLowerCase()) {
      case 'excellent': 
        return { 
          color: 'text-accent-green',
          description: 'Perfect timing - high market demand and readiness'
        };
      case 'good': 
        return { 
          color: 'text-accent-blue',
          description: 'Favorable market conditions for launch'
        };
      case 'fair': 
        return { 
          color: 'text-accent-orange',
          description: 'Acceptable timing with some market challenges'
        };
      default: 
        return { 
          color: 'text-dark-400',
          description: 'Market timing not assessed'
        };
    }
  };

  const Tooltip = ({ children, content, position = 'top' }) => (
    <div className="relative group/tooltip">
      {children}
      <div className={`absolute z-50 px-3 py-2 text-sm text-dark-100 bg-dark-800 border border-dark-700 rounded-lg shadow-xl opacity-0 group-hover/tooltip:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap ${
        position === 'top' ? 'bottom-full left-1/2 transform -translate-x-1/2 mb-2' :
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

  const difficultyConfig = getDifficultyConfig(opportunity.difficulty);
  const scoreConfig = getScoreConfig(opportunity.score);
  const marketTimingConfig = getMarketTimingConfig(opportunity.marketTiming);

  return (
    <Link to={`/opportunity/${opportunity.id}`} className="block group">
      <div className="glass-effect rounded-2xl p-6 h-full flex flex-col card-hover border border-dark-700/50 group-hover:border-brand-primary/30 relative overflow-hidden">
        
        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/5 via-transparent to-brand-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Header */}
        <div className="relative flex items-start justify-between mb-4">
          <div className="flex-1 pr-4">
            <div className="flex items-center space-x-2 mb-2">
              <LightBulbIcon className="w-5 h-5 text-brand-accent" />
              <span className="text-xs font-medium text-brand-accent uppercase tracking-wider">Startup Idea</span>
            </div>
            <h3 className="text-xl font-bold text-dark-100 mb-2 line-clamp-2 group-hover:text-white transition-colors duration-200">
              {opportunity.title}
            </h3>
          </div>
          
          {/* Favorite & Score */}
          <div className="flex flex-col items-end space-y-2">
            <button
              onClick={toggleFavorite}
              className={`p-2 rounded-lg transition-all duration-200 ${
                isFavorite 
                  ? 'bg-accent-orange/20 text-accent-orange' 
                  : 'bg-dark-800/50 text-dark-400 hover:bg-accent-orange/20 hover:text-accent-orange'
              }`}
            >
              {isFavorite ? (
                <StarIconSolid className="w-5 h-5" />
              ) : (
                <StarIcon className="w-5 h-5" />
              )}
            </button>
            
            <Tooltip content={`AI Score: ${opportunity.score || 'N/A'}/100 - ${scoreConfig.description}`} position="left">
              <div className={`px-3 py-1 rounded-full text-sm font-bold border cursor-help ${scoreConfig.bg} ${scoreConfig.color} ${scoreConfig.border}`}>
                {opportunity.score || 'N/A'}
              </div>
            </Tooltip>
          </div>
        </div>

        {/* Problem Description */}
        <p className="text-dark-300 text-sm leading-relaxed mb-4 line-clamp-3 flex-1">
          {opportunity.problem}
        </p>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="flex items-center space-x-2">
            <ClockIcon className="w-4 h-4 text-dark-400" />
            <div>
              <p className="text-xs text-dark-400">Time to Market</p>
              <Tooltip content={`Expected time from MVP to market launch based on development complexity`} position="bottom">
                <p className="text-sm font-medium text-dark-200 cursor-help border-b border-dashed border-dark-600 hover:border-brand-primary transition-colors">
                  {opportunity.timeToMarket || 'N/A'} months
                </p>
              </Tooltip>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <ArrowTrendingUpIcon className={`w-4 h-4 ${marketTimingConfig.color}`} />
            <div>
              <p className="text-xs text-dark-400">Market Timing</p>
              <Tooltip content={marketTimingConfig.description} position="bottom">
                <p className={`text-sm font-medium capitalize cursor-help border-b border-dashed border-dark-600 hover:border-brand-primary transition-colors ${marketTimingConfig.color}`}>
                  {opportunity.marketTiming || 'Unknown'}
                </p>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Monetization */}
        {opportunity.monetization && (
          <div className="glass-effect rounded-lg p-4 mb-4 border border-dark-700/30">
            <div className="flex items-center space-x-2 mb-2">
              <CurrencyDollarIcon className="w-4 h-4 text-accent-green" />
              <span className="text-xs font-medium text-accent-green uppercase tracking-wider">Revenue Model</span>
            </div>
            <p className="text-sm text-dark-200 capitalize mb-1">{opportunity.monetization.model}</p>
            <p className="text-xs text-dark-400">{opportunity.monetization.pricing}</p>
          </div>
        )}

        {/* AI Capabilities */}
        {opportunity.aiCapabilities && opportunity.aiCapabilities.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <CpuChipIcon className="w-4 h-4 text-brand-secondary" />
              <span className="text-xs font-medium text-brand-secondary">AI Capabilities</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {opportunity.aiCapabilities.slice(0, 3).map((capability, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-brand-secondary/10 text-brand-secondary text-xs rounded-lg border border-brand-secondary/20"
                >
                  {capability}
                </span>
              ))}
              {opportunity.aiCapabilities.length > 3 && (
                <span className="px-2 py-1 bg-dark-800/50 text-dark-400 text-xs rounded-lg">
                  +{opportunity.aiCapabilities.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Tags */}
        {opportunity.tags && opportunity.tags.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {opportunity.tags.slice(0, 4).map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-dark-800/50 text-dark-300 text-xs rounded-full border border-dark-700/50"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-dark-700/50 mt-auto">
          <div className="flex items-center space-x-2">
            <Tooltip content={difficultyConfig.description} position="top">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border cursor-help ${difficultyConfig.color}`}>
                <span className="mr-1">{difficultyConfig.icon}</span>
                {difficultyConfig.label}
              </span>
            </Tooltip>
          </div>
          
          <div className="flex items-center space-x-2 text-brand-primary group-hover:text-brand-accent transition-colors">
            <span className="text-sm font-medium">View Details</span>
            <ArrowTopRightOnSquareIcon className="w-4 h-4 transform group-hover:scale-110 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default OpportunityCard;