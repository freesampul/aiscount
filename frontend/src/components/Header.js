import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  SparklesIcon, 
  CpuChipIcon, 
  UserCircleIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="relative z-50 glass-effect border-b border-dark-700/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <Link to="/" className="group flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center group-hover:shadow-glow transition-all duration-300">
                <SparklesIcon className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -inset-1 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold gradient-text">
                StartupScout
              </h1>
              <p className="text-dark-400 text-sm">AI-Powered Discovery</p>
            </div>
          </Link>

          <nav className="flex items-center space-x-6">
            <Link
              to="/"
              className={`relative px-3 py-2 text-sm font-medium transition-all duration-200 rounded-lg ${
                location.pathname === '/'
                  ? 'text-brand-primary bg-brand-primary/10 border border-brand-primary/20'
                  : 'text-dark-300 hover:text-brand-primary hover:bg-dark-800/50'
              }`}
            >
              Dashboard
            </Link>

            <Link
              to="/tools"
              className={`relative px-3 py-2 text-sm font-medium transition-all duration-200 rounded-lg ${
                location.pathname === '/tools'
                  ? 'text-brand-primary bg-brand-primary/10 border border-brand-primary/20'
                  : 'text-dark-300 hover:text-brand-primary hover:bg-dark-800/50'
              }`}
            >
              Tools
            </Link>

            <Link
              to="/premium"
              className={`relative px-3 py-2 text-sm font-medium transition-all duration-200 rounded-lg ${
                location.pathname === '/premium'
                  ? 'text-brand-secondary bg-brand-secondary/10 border border-brand-secondary/20'
                  : 'text-dark-300 hover:text-brand-secondary hover:bg-dark-800/50'
              }`}
            >
              <span className="flex items-center space-x-1">
                <SparklesIcon className="w-4 h-4" />
                <span>Premium</span>
              </span>
            </Link>

            <div className="h-6 w-px bg-dark-700"></div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-dark-800/30 rounded-lg border border-dark-700/30">
                  <UserCircleIcon className="w-4 h-4 text-brand-primary" />
                  <span className="text-sm text-white">{user?.firstName}</span>
                  <span className="text-xs text-brand-primary bg-brand-primary/20 px-2 py-0.5 rounded capitalize">
                    {user?.subscription?.plan || 'Free'}
                  </span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium text-dark-300 hover:text-white rounded-lg hover:bg-dark-800/50 transition-all duration-200"
                >
                  <ArrowRightOnRectangleIcon className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-dark-300 hover:text-white transition-all duration-200 rounded-lg hover:bg-dark-800/50"
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg hover:shadow-glow transition-all duration-200"
                >
                  Get Started
                </Link>
              </>
            )}
            
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-dark-800/30 rounded-lg border border-dark-700/30 text-xs">
              <CpuChipIcon className="w-3.5 h-3.5 text-brand-accent" />
              <span className="text-dark-400">AI-Powered</span>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;