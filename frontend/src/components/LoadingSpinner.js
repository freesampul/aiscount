import React, { useState, useEffect } from 'react';
import {
  GlobeAltIcon,
  CpuChipIcon,
  LightBulbIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const LoadingSpinner = ({ message = 'Loading...', size = 'medium', detailed = false }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentSubstep, setCurrentSubstep] = useState(0);

  const processingSteps = [
    {
      id: 'scraping',
      label: 'Scraping Market Data',
      icon: GlobeAltIcon,
      substeps: [
        'Analyzing Hacker News trends...',
        'Checking Product Hunt launches...',
        'Reading TechCrunch articles...',
        'Searching Google for insights...',
      ],
      duration: 15000,
      color: 'text-brand-accent'
    },
    {
      id: 'processing',
      label: 'AI Analysis & Processing',
      icon: CpuChipIcon,
      substeps: [
        'Processing collected data...',
        'Analyzing market trends...',
        'Identifying opportunities...',
        'Calculating potential scores...',
      ],
      duration: 20000,
      color: 'text-brand-primary'
    },
    {
      id: 'generating',
      label: 'Generating Startup Ideas',
      icon: LightBulbIcon,
      substeps: [
        'Creating innovative concepts...',
        'Developing business models...',
        'Assessing market potential...',
        'Finalizing recommendations...',
      ],
      duration: 10000,
      color: 'text-brand-secondary'
    }
  ];

  const funFacts = [
    "🚀 Over 5.4 million new businesses are started each year in the US",
    "💡 90% of startups fail, but AI can help identify better opportunities",
    "📊 The AI market is expected to reach $1.8 trillion by 2030",
    "🎯 Y Combinator has funded over 3,000 startups since 2005",
    "💰 Venture capital invested $415 billion globally in 2022",
    "🌟 The average startup takes 2-3 years to become profitable"
  ];

  useEffect(() => {
    if (!detailed) return;
    
    const timer = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 1;
        
        // Update step and substep based on progress
        if (newProgress < 33) {
          setCurrentStep(0);
          setCurrentSubstep(Math.floor((newProgress / 33) * 4));
        } else if (newProgress < 66) {
          setCurrentStep(1);
          setCurrentSubstep(Math.floor(((newProgress - 33) / 33) * 4));
        } else if (newProgress < 100) {
          setCurrentStep(2);
          setCurrentSubstep(Math.floor(((newProgress - 66) / 34) * 4));
        }
        
        return newProgress >= 100 ? 0 : newProgress;
      });
    }, 600);

    return () => clearInterval(timer);
  }, [detailed]);

  if (!detailed) {
    return (
      <div className="flex items-center justify-center space-x-3">
        <div className="relative">
          <div className="w-8 h-8 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-8 h-8 bg-brand-primary/20 rounded-full animate-pulse"></div>
        </div>
        <span className="text-dark-300 font-medium">{message}</span>
      </div>
    );
  }

  const currentStepData = processingSteps[currentStep];
  const IconComponent = currentStepData.icon;
  const currentFact = funFacts[currentStep % funFacts.length];

  return (
    <div className="glass-effect rounded-2xl p-8 max-w-md mx-auto border border-dark-700/50 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center space-x-2 bg-dark-800/50 rounded-full px-4 py-2 mb-4">
          <SparklesIcon className="w-4 h-4 text-brand-accent" />
          <span className="text-sm text-dark-300">AI Market Analysis</span>
        </div>
        <h3 className="text-xl font-bold gradient-text mb-2">Discovering Opportunities</h3>
        <p className="text-dark-400 text-sm">{message}</p>
      </div>

      {/* Circular Progress */}
      <div className="relative w-32 h-32 mx-auto mb-8">
        {/* Background circle */}
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-dark-800"
          />
          {/* Progress circle */}
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="url(#gradient)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={351.86}
            strokeDashoffset={351.86 - (351.86 * progress) / 100}
            className="transition-all duration-300 ease-out drop-shadow-glow"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <div className={`p-3 rounded-full bg-dark-800/50 mb-2 ${currentStepData.color}`}>
            <IconComponent className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold text-dark-100">{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Current Step */}
      <div className="text-center mb-6">
        <h4 className={`text-lg font-semibold mb-2 ${currentStepData.color}`}>
          {currentStepData.label}
        </h4>
        <p className="text-dark-300 text-sm animate-pulse">
          {currentStepData.substeps[Math.min(currentSubstep, currentStepData.substeps.length - 1)]}
        </p>
      </div>

      {/* Step Progress Indicators */}
      <div className="flex justify-center space-x-4 mb-6">
        {processingSteps.map((step, index) => {
          const StepIcon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          
          return (
            <div
              key={step.id}
              className={`flex flex-col items-center space-y-2 ${
                isActive ? 'scale-110' : 'scale-90'
              } transition-all duration-300`}
            >
              <div
                className={`p-2 rounded-full border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-accent-green/20 border-accent-green text-accent-green'
                    : isActive
                    ? `bg-dark-800/50 border-brand-primary ${step.color} shadow-glow-sm`
                    : 'bg-dark-800/30 border-dark-700 text-dark-500'
                }`}
              >
                {isCompleted ? (
                  <CheckCircleIcon className="w-4 h-4" />
                ) : (
                  <StepIcon className="w-4 h-4" />
                )}
              </div>
              <span className={`text-xs font-medium ${
                isActive ? step.color : 'text-dark-500'
              }`}>
                {step.label.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Fun Fact */}
      <div className="bg-dark-800/30 rounded-lg p-4 border border-dark-700/50">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-8 h-8 bg-brand-primary/20 rounded-full flex items-center justify-center">
            <span className="text-brand-primary text-sm font-bold">💡</span>
          </div>
          <div>
            <p className="text-xs font-medium text-brand-primary mb-1">Did you know?</p>
            <p className="text-sm text-dark-300 leading-relaxed">{currentFact}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;