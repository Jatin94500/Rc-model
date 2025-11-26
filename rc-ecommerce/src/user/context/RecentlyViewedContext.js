import React, { createContext, useContext, useState, useEffect } from 'react';
import { analyticsAPI } from '../../utils/api';
import { useAuth } from './AuthContext';

const RecentlyViewedContext = createContext();

export const useRecentlyViewed = () => {
  const context = useContext(RecentlyViewedContext);
  if (!context) {
    throw new Error('useRecentlyViewed must be used within RecentlyViewedProvider');
  }
  return context;
};

export const RecentlyViewedProvider = ({ children }) => {
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const saved = localStorage.getItem('recentlyViewed');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error parsing recently viewed:', error);
      localStorage.removeItem('recentlyViewed');
      return [];
    }
  });
  
  const { user, token } = useAuth();

  useEffect(() => {
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const addToRecentlyViewed = async (product) => {
    const productId = product.id || product._id;
    const viewedProduct = {
      id: productId,
      _id: productId,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice,
      images: product.images || [],
      category: product.category,
      brand: product.brand,
      rating: product.rating || product.averageRating,
      viewedAt: new Date().toISOString()
    };
    
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => (p.id || p._id) !== productId);
      const updated = [viewedProduct, ...filtered].slice(0, 10);
      return updated;
    });
    
    // Track analytics if user is logged in
    if (user && token) {
      try {
        // Simple analytics tracking - can be enhanced later
        console.log('Product viewed:', { productId, category: product.category });
      } catch (error) {
        console.error('Failed to track product view:', error);
      }
    }
  };

  const removeFromRecentlyViewed = (productId) => {
    setRecentlyViewed(prev => 
      prev.filter(p => (p.id || p._id) !== productId)
    );
  };

  const getRecentlyViewedByCategory = (category) => {
    return recentlyViewed.filter(product => 
      product.category?.toLowerCase() === category?.toLowerCase()
    );
  };

  const getRecentlyViewedCount = () => {
    return recentlyViewed.length;
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
    localStorage.removeItem('recentlyViewed');
  };

  return (
    <RecentlyViewedContext.Provider value={{ 
      recentlyViewed, 
      addToRecentlyViewed, 
      removeFromRecentlyViewed,
      clearRecentlyViewed,
      getRecentlyViewedByCategory,
      getRecentlyViewedCount
    }}>
      {children}
    </RecentlyViewedContext.Provider>
  );
};
