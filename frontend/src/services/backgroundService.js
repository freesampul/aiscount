import { apiService } from './api';
import { localStorageService } from '../utils/localStorage';

class BackgroundService {
  constructor() {
    this.pollingInterval = null;
    this.isPolling = false;
    this.defaultInterval = 30 * 60 * 1000; // 30 minutes
  }

  startPolling(callback, intervalMinutes = 30) {
    if (this.isPolling) {
      console.log('🔄 Background polling already running');
      return;
    }

    const intervalMs = intervalMinutes * 60 * 1000;
    
    console.log(`🚀 Starting background polling every ${intervalMinutes} minutes`);
    
    this.isPolling = true;
    this.pollingInterval = setInterval(async () => {
      try {
        console.log('🔄 Background refresh triggered');
        const response = await apiService.getOpportunities(true);
        
        if (response.success && callback) {
          callback(response);
        }
      } catch (error) {
        console.error('Background polling error:', error);
        // Don't stop polling on error, just log it
      }
    }, intervalMs);
  }

  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      this.isPolling = false;
      console.log('⏹️ Background polling stopped');
    }
  }

  isPollingActive() {
    return this.isPolling;
  }

  // Auto-start polling based on user preferences
  initializeFromPreferences(callback) {
    const preferences = localStorageService.getPreferences();
    
    if (preferences.autoRefresh) {
      const interval = preferences.refreshInterval || 30;
      this.startPolling(callback, interval);
    }
  }

  // Update polling interval
  updatePollingInterval(intervalMinutes, callback) {
    if (this.isPolling) {
      this.stopPolling();
      this.startPolling(callback, intervalMinutes);
    }
    
    // Update preferences
    const preferences = localStorageService.getPreferences();
    preferences.autoRefresh = true;
    preferences.refreshInterval = intervalMinutes;
    localStorageService.savePreferences(preferences);
  }

  // Enable/disable auto-refresh
  setAutoRefresh(enabled, callback, intervalMinutes = 30) {
    const preferences = localStorageService.getPreferences();
    preferences.autoRefresh = enabled;
    preferences.refreshInterval = intervalMinutes;
    localStorageService.savePreferences(preferences);

    if (enabled) {
      this.startPolling(callback, intervalMinutes);
    } else {
      this.stopPolling();
    }
  }
}

export const backgroundService = new BackgroundService();