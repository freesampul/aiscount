/**
 * Tools Page Component
 * 
 * Main dashboard for authenticated users to manage startups and use AI tools
 */

import React, { useState, useEffect } from 'react';
import { 
  PlusIcon,
  RocketLaunchIcon,
  UsersIcon,
  ChartBarIcon,
  DocumentTextIcon,
  PhotoIcon,
  PresentationChartLineIcon,
  CogIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../../services/api';

const ToolsPage = () => {
  const [user, setUser] = useState(null);
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Load user's startups
    loadStartups();
  }, []);

  const loadStartups = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setLoading(false);
        return;
      }

      const data = await apiService.getStartups();
      if (data.success) {
        setStartups(data.startups || []);
      }
    } catch (error) {
      console.error('Error loading startups:', error);
    } finally {
      setLoading(false);
    }
  };

  const aiTools = [
    {
      name: 'Business Plan Generator',
      description: 'Create comprehensive business plans with AI',
      icon: DocumentTextIcon,
      color: 'from-blue-500 to-blue-600',
      available: user?.plan !== 'free'
    },
    {
      name: 'Pitch Deck Creator',
      description: 'Generate professional pitch decks',
      icon: PresentationChartLineIcon,
      color: 'from-purple-500 to-purple-600',
      available: user?.plan !== 'free'
    },
    {
      name: 'Logo Generator',
      description: 'Create stunning logos with AI',
      icon: PhotoIcon,
      color: 'from-green-500 to-green-600',
      available: true
    },
    {
      name: 'Market Analysis',
      description: 'Deep dive into your target market',
      icon: ChartBarIcon,
      color: 'from-orange-500 to-orange-600',
      available: true
    }
  ];

  const quickActions = [
    {
      name: 'Create New Startup',
      description: 'Start a new startup project',
      icon: PlusIcon,
      action: () => alert('Create startup modal coming soon!'),
      color: 'bg-gradient-to-r from-brand-primary to-brand-secondary'
    },
    {
      name: 'Analyze Idea',
      description: 'Get AI feedback on your startup idea',
      icon: SparklesIcon,
      action: () => alert('Idea analyzer coming soon!'),
      color: 'bg-gradient-to-r from-brand-secondary to-brand-accent'
    }
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Please Sign In</h2>
          <p className="text-dark-400 mb-6">You need to be signed in to access tools</p>
          <a
            href="/login"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium rounded-lg hover:shadow-glow transition-all duration-200"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">
                Welcome back, {user.firstName}! 👋
              </h1>
              <p className="text-dark-400 mt-2">
                Manage your startups and create with AI-powered tools
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="px-4 py-2 bg-gradient-to-r from-brand-primary/20 to-brand-secondary/20 rounded-lg border border-brand-primary/30">
                <span className="text-brand-primary font-medium capitalize">{user.plan} Plan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {quickActions.map((action) => {
            const ActionIcon = action.icon;
            return (
              <button
                key={action.name}
                onClick={action.action}
                className={`${action.color} p-6 rounded-2xl text-white text-left hover:shadow-glow transition-all duration-200 transform hover:scale-105`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <ActionIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{action.name}</h3>
                    <p className="text-white/80 text-sm">{action.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* My Startups */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">My Startups</h2>
            <button className="flex items-center space-x-2 px-4 py-2 bg-dark-800/50 border border-dark-700/50 rounded-lg text-dark-300 hover:text-white hover:border-dark-600/50 transition-all duration-200">
              <PlusIcon className="w-4 h-4" />
              <span>New Startup</span>
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-effect rounded-2xl p-6 border border-dark-700/50 animate-pulse">
                  <div className="h-4 bg-dark-700 rounded mb-4"></div>
                  <div className="h-3 bg-dark-800 rounded mb-2"></div>
                  <div className="h-3 bg-dark-800 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : startups.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {startups.map((startup) => (
                <div key={startup._id} className="glass-effect rounded-2xl p-6 border border-dark-700/50 hover:border-dark-600/50 transition-all duration-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-2">{startup.name}</h3>
                      <p className="text-dark-400 text-sm mb-3">{startup.description}</p>
                      
                      <div className="flex items-center space-x-4 text-xs">
                        <span className="px-2 py-1 bg-brand-primary/20 text-brand-primary rounded">
                          {startup.stage}
                        </span>
                        <span className="px-2 py-1 bg-dark-800/50 text-dark-300 rounded">
                          {startup.industry}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-dark-800/50">
                    <div className="flex items-center space-x-3 text-xs text-dark-400">
                      <div className="flex items-center space-x-1">
                        <UsersIcon className="w-3 h-3" />
                        <span>{startup.teamSize || 1}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <RocketLaunchIcon className="w-3 h-3" />
                        <span className="capitalize">{startup.userRole}</span>
                      </div>
                    </div>
                    
                    <button className="text-brand-primary hover:text-brand-secondary transition-colors">
                      <CogIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <RocketLaunchIcon className="w-16 h-16 text-dark-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No startups yet</h3>
              <p className="text-dark-400 mb-6">Create your first startup project to get started</p>
              <button className="px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium rounded-lg hover:shadow-glow transition-all duration-200">
                Create Your First Startup
              </button>
            </div>
          )}
        </div>

        {/* AI Tools */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">AI-Powered Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiTools.map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <div
                  key={tool.name}
                  className={`glass-effect rounded-2xl p-6 border border-dark-700/50 transition-all duration-200 ${
                    tool.available ? 'hover:border-dark-600/50 cursor-pointer' : 'opacity-50'
                  }`}
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${tool.color} rounded-xl flex items-center justify-center mb-4`}>
                    <ToolIcon className="w-6 h-6 text-white" />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-white mb-2">{tool.name}</h3>
                  <p className="text-dark-400 text-sm mb-4">{tool.description}</p>
                  
                  {tool.available ? (
                    <button className="w-full py-2 bg-dark-800/50 border border-dark-700/50 rounded-lg text-dark-300 hover:text-white hover:border-dark-600/50 transition-all duration-200">
                      Use Tool
                    </button>
                  ) : (
                    <div className="text-center">
                      <p className="text-xs text-dark-500 mb-2">Requires Pro Plan</p>
                      <a
                        href="/premium"
                        className="text-xs text-brand-primary hover:text-brand-secondary transition-colors"
                      >
                        Upgrade Now
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolsPage;