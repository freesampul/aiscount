
// Local storage utilities for managing favorites and user preferences

export const localStorageService = {
  // Favorites management
  getFavorites() {
    try {
      const favorites = localStorage.getItem('startup_favorites');
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('Error reading favorites from localStorage:', error);
      return [];
    }
  },

  addFavorite(ideaId) {
    try {
      const favorites = this.getFavorites();
      if (!favorites.includes(ideaId)) {
        favorites.push(ideaId);
        localStorage.setItem('startup_favorites', JSON.stringify(favorites));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding favorite to localStorage:', error);
      return false;
    }
  },

  removeFavorite(ideaId) {
    try {
      const favorites = this.getFavorites();
      const updatedFavorites = favorites.filter(id => id !== ideaId);
      localStorage.setItem('startup_favorites', JSON.stringify(updatedFavorites));
      return true;
    } catch (error) {
      console.error('Error removing favorite from localStorage:', error);
      return false;
    }
  },

  isFavorite(ideaId) {
    const favorites = this.getFavorites();
    return favorites.includes(ideaId);
  },

  // User preferences
  getPreferences() {
    try {
      const prefs = localStorage.getItem('user_preferences');
      return prefs ? JSON.parse(prefs) : {
        autoRefresh: false,
        refreshInterval: 30, // minutes
        emailNotifications: false,
        preferredTags: [],
        sortBy: 'score' // score, date, alphabetical
      };
    } catch (error) {
      console.error('Error reading preferences from localStorage:', error);
      return {};
    }
  },

  savePreferences(preferences) {
    try {
      localStorage.setItem('user_preferences', JSON.stringify(preferences));
      return true;
    } catch (error) {
      console.error('Error saving preferences to localStorage:', error);
      return false;
    }
  },

  // Cache management
  getCachedData(key) {
    try {
      const cached = localStorage.getItem(`cache_${key}`);
      if (!cached) return null;
      
      const { data, timestamp, expiry } = JSON.parse(cached);
      
      // Check if cache is expired
      if (Date.now() > timestamp + expiry) {
        localStorage.removeItem(`cache_${key}`);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error reading cached data:', error);
      return null;
    }
  },

  setCachedData(key, data, expiryMinutes = 30) {
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
        expiry: expiryMinutes * 60 * 1000
      };
      localStorage.setItem(`cache_${key}`, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error setting cached data:', error);
    }
  },

  clearCache() {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('cache_')) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }
};