// Storage helper functions with consistent error handling and browser compatibility
import { STORAGE_KEYS, ERROR_MESSAGES } from './constants';
import { handleApiError } from './apiHelper';
import { generateTempId } from './idHelper';

// Storage types
export const STORAGE_TYPES = {
  LOCAL: 'localStorage',
  SESSION: 'sessionStorage',
  MEMORY: 'memory'
};

// In-memory storage fallback
const memoryStorage = new Map();

// Check storage availability
const isStorageAvailable = (type) => {
  try {
    if (typeof window === 'undefined') return false;
    const storage = window[type];
    const testKey = `__storage_test_${generateTempId()}`;
    storage.setItem(testKey, 'test');
    storage.removeItem(testKey);
    return true;
  } catch (error) {
    return false;
  }
};

// Get storage instance
const getStorageInstance = (type = STORAGE_TYPES.LOCAL) => {
  if (typeof window !== 'undefined' && isStorageAvailable(type)) {
    return window[type];
  }
  return null;
};

export const storage = {
  // Get item from storage
  get: (key, storageType = STORAGE_TYPES.LOCAL) => {
    try {
      const storageInstance = getStorageInstance(storageType);
      
      if (storageInstance) {
        const item = storageInstance.getItem(key);
        return item ? JSON.parse(item) : null;
      }
      
      // Fallback to memory storage
      const memoryItem = memoryStorage.get(key);
      return memoryItem || null;
    } catch (error) {
      const apiError = handleApiError(error);
      console.error('Storage get error:', apiError.message);
      return null;
    }
  },

  // Set item in storage
  set: (key, value, storageType = STORAGE_TYPES.LOCAL, options = {}) => {
    try {
      const storageInstance = getStorageInstance(storageType);
      const dataToStore = {
        value,
        timestamp: Date.now(),
        expires: options.expires || null,
        version: options.version || '1.0'
      };
      
      if (storageInstance) {
        storageInstance.setItem(key, JSON.stringify(dataToStore));
        return { success: true, error: null };
      }
      
      // Fallback to memory storage
      memoryStorage.set(key, dataToStore);
      return { success: true, error: null, fallback: 'memory' };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  },

  // Remove item from storage
  remove: (key, storageType = STORAGE_TYPES.LOCAL) => {
    try {
      const storageInstance = getStorageInstance(storageType);
      
      if (storageInstance) {
        storageInstance.removeItem(key);
      }
      
      // Also remove from memory storage
      memoryStorage.delete(key);
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  },

  // Clear all storage
  clear: (storageType = STORAGE_TYPES.LOCAL) => {
    try {
      const storageInstance = getStorageInstance(storageType);
      
      if (storageInstance) {
        storageInstance.clear();
      }
      
      // Also clear memory storage
      memoryStorage.clear();
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  },
  
  // Get item with expiration check
  getWithExpiry: (key, storageType = STORAGE_TYPES.LOCAL) => {
    try {
      const data = storage.get(key, storageType);
      
      if (!data) return null;
      
      // Check if data has expiration
      if (data.expires && Date.now() > data.expires) {
        storage.remove(key, storageType);
        return null;
      }
      
      return data.value !== undefined ? data.value : data;
    } catch (error) {
      const apiError = handleApiError(error);
      console.error('Storage getWithExpiry error:', apiError.message);
      return null;
    }
  },
  
  // Set item with expiration
  setWithExpiry: (key, value, expiryMinutes = 60, storageType = STORAGE_TYPES.LOCAL) => {
    const expires = Date.now() + (expiryMinutes * 60 * 1000);
    return storage.set(key, value, storageType, { expires });
  },
  
  // Check if storage is available
  isAvailable: (storageType = STORAGE_TYPES.LOCAL) => {
    return isStorageAvailable(storageType);
  }
};

// Predefined storage helpers using constants
export const tokenStorage = {
  get: () => storage.get(STORAGE_KEYS.TOKEN),
  set: (token) => storage.set(STORAGE_KEYS.TOKEN, token),
  remove: () => storage.remove(STORAGE_KEYS.TOKEN)
};

export const userStorage = {
  get: () => storage.get(STORAGE_KEYS.USER),
  set: (user) => storage.set(STORAGE_KEYS.USER, user),
  remove: () => storage.remove(STORAGE_KEYS.USER)
};

export const cartStorage = {
  get: () => storage.get(STORAGE_KEYS.CART),
  set: (cart) => storage.set(STORAGE_KEYS.CART, cart),
  remove: () => storage.remove(STORAGE_KEYS.CART)
};

export const themeStorage = {
  get: () => storage.get(STORAGE_KEYS.THEME),
  set: (theme) => storage.set(STORAGE_KEYS.THEME, theme),
  remove: () => storage.remove(STORAGE_KEYS.THEME)
};

export default storage;