import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

const MarketSummary = ({ analysis }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!analysis || !analysis.summary) {
    return null;
  }

  // Parse the summary to extract key points (basic implementation)
  const summaryLines = analysis.summary.split('\n').filter(line => line.trim());
  const preview = summaryLines.slice(0, 3).join(' ').substring(0, 200) + '...';

  return (
    <div className="mb-8 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg border border-primary-100 overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
              <ArrowTrendingUpIcon className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Market Analysis</h2>
              <p className="text-sm text-gray-600">
                AI-powered insights from {analysis.model || 'OpenAI'}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 transition-colors"
          >
            <span className="text-sm font-medium">
              {isExpanded ? 'Show Less' : 'Show More'}
            </span>
            {isExpanded ? (
              <ChevronUpIcon className="w-4 h-4" />
            ) : (
              <ChevronDownIcon className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Summary Content */}
        <div className="prose prose-sm max-w-none">
          {isExpanded ? (
            <div className="whitespace-pre-wrap text-gray-700">
              {analysis.summary}
            </div>
          ) : (
            <p className="text-gray-700">
              {preview}
            </p>
          )}
        </div>

        {/* Metadata */}
        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <span>Analyzed: {new Date(analysis.analyzedAt).toLocaleString()}</span>
            {analysis.tokensUsed && (
              <span>Tokens used: {analysis.tokensUsed.toLocaleString()}</span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Live Data</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketSummary;