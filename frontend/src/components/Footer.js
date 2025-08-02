import React from 'react';
import { HeartIcon, CodeBracketIcon, SparklesIcon } from '@heroicons/react/24/outline';

const Footer = () => {
  return (
    <footer className="relative mt-auto border-t border-dark-700/50">
      <div className="glass-effect">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-8">
            
            {/* Brand Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg flex items-center justify-center">
                  <SparklesIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold gradient-text">StartupScout</span>
              </div>
              <p className="text-dark-400 text-sm leading-relaxed">
                Discover tomorrow's startup opportunities with AI-powered market intelligence and real-time trend analysis.
              </p>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h3 className="text-dark-200 font-semibold">Platform</h3>
              <div className="space-y-2">
                <a href="/" className="block text-dark-400 hover:text-brand-primary transition-colors text-sm">
                  Dashboard
                </a>
                <a href="#" className="block text-dark-400 hover:text-brand-primary transition-colors text-sm">
                  Market Analysis
                </a>
                <a href="#" className="block text-dark-400 hover:text-brand-primary transition-colors text-sm">
                  Trending Opportunities
                </a>
              </div>
            </div>

            {/* Tech Info */}
            <div className="space-y-4">
              <h3 className="text-dark-200 font-semibold">Powered By</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-accent-green/20 rounded flex items-center justify-center">
                    <span className="text-accent-green text-xs">AI</span>
                  </div>
                  <span className="text-dark-400 text-sm">OpenAI GPT-4</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CodeBracketIcon className="w-6 h-6 text-brand-accent" />
                  <span className="text-dark-400 text-sm">React & Node.js</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="mt-12 pt-8 border-t border-dark-700/50">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="flex items-center space-x-2 text-dark-400 text-sm">
                <span>Built with</span>
                <HeartIcon className="w-4 h-4 text-accent-red" />
                <span>for entrepreneurs and innovators</span>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-dark-400">
                <span>© 2024 StartupScout</span>
                <span className="text-dark-600">|</span>
                <span>AI-Powered Discovery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;