import React, { createContext, useState, useContext, useEffect } from 'react';
import { wishlistAPI } from '../../utils/api';
import { toast } from '../../utils/toast';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistSummary, setWishlistSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (user && token && isAuthenticated) {
      fetchWishlist();
      fetchWishlistSummary();
    } else if (!user) {
      // Load from localStorage for non-authenticated users
      const savedWishlist = localStorage.getItem('wishlist');
      if (savedWishlist) {
        try {
          setWishlistItems(JSON.parse(savedWishlist));
        } catch (error) {
          console.error('Error parsing saved wishlist:', error);
          localStorage.removeItem('wishlist');
        }
      }
    }
  }, [user, token, isAuthenticated]);

  const fetchWishlist = async () => {
    if (!token) return;
    
    try {
      setLoading(true);
      const response = await wishlistAPI.get({ includeProducts: 'true' }, token);
      setWishlistItems(response.data?.items || []);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
      // Fallback to localStorage
      const savedWishlist = localStorage.getItem('wishlist');
      if (savedWishlist) {
        try {
          setWishlistItems(JSON.parse(savedWishlist));
        } catch (parseError) {
          console.error('Error parsing saved wishlist:', parseError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlistSummary = async () => {
    if (!token) return;
    
    try {
      const response = await wishlistAPI.getSummary(token);
      setWishlistSummary(response.data || { totalItems: 0 });
    } catch (error) {
      console.error('Failed to fetch wishlist summary:', error);
    }
  };

  // Save to localStorage for non-authenticated users
  useEffect(() => {
    if (!user && wishlistItems.length > 0) {
      localStorage.setItem('wishlist', JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, user]);

  const addToWishlist = async (product) => {
    const productId = product._id || product.id;

    if (!user || !token) {
      // For non-authenticated users, use localStorage
      const newItem = { ...product, _id: productId };
      setWishlistItems(prev => {
        const exists = prev.some(item => (item._id || item.id) === productId);
        if (exists) {
          toast.info('Product already in wishlist');
          return prev;
        }
        toast.success('Added to wishlist');
        return [...prev, newItem];
      });
      return;
    }

    try {
      setLoading(true);
      await wishlistAPI.add(productId, token);
      await fetchWishlist();
      await fetchWishlistSummary();
      toast.success('Added to wishlist');
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      toast.error(error.response?.data?.message || 'Failed to add to wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!user || !token) {
      // For non-authenticated users, use localStorage
      setWishlistItems(prev => {
        const filtered = prev.filter(item => (item._id || item.id) !== productId);
        toast.success('Removed from wishlist');
        return filtered;
      });
      return;
    }

    try {
      setLoading(true);
      await wishlistAPI.remove(productId, token);
      await fetchWishlist();
      await fetchWishlistSummary();
      toast.success('Removed from wishlist');
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      toast.error(error.response?.data?.message || 'Failed to remove from wishlist');
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productId) => {
    if (user && token) {
      return wishlistItems.some(item => item.productId === productId);
    }
    return wishlistItems.some(item => (item._id || item.id) === productId);
  };

  const checkWishlistStatus = async (productId) => {
    if (!user || !token) {
      return isInWishlist(productId);
    }

    try {
      const response = await wishlistAPI.check(productId, token);
      return response.data?.isInWishlist || false;
    } catch (error) {
      console.error('Failed to check wishlist status:', error);
      return isInWishlist(productId);
    }
  };

  const clearWishlist = async () => {
    if (!user || !token) {
      // For non-authenticated users, clear localStorage
      setWishlistItems([]);
      localStorage.removeItem('wishlist');
      toast.success('Wishlist cleared');
      return;
    }

    try {
      setLoading(true);
      await wishlistAPI.clear(token);
      setWishlistItems([]);
      setWishlistSummary({});
      toast.success('Wishlist cleared');
    } catch (error) {
      console.error('Failed to clear wishlist:', error);
      toast.error(error.response?.data?.message || 'Failed to clear wishlist');
    } finally {
      setLoading(false);
    }
  };

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      wishlistSummary,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      checkWishlistStatus,
      clearWishlist,
      loading,
      fetchWishlist,
      fetchWishlistSummary
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
};
