import React, { createContext, useState, useEffect, useContext } from 'react';
import { cartAPI } from '../../utils/api';
import { toast } from '../../utils/toast';
import { useAuth } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    if (!user || !token) {
      const savedCart = localStorage.getItem('guest-cart');
      try {
        setCartItems(savedCart ? JSON.parse(savedCart) : []);
      } catch (e) {
        setCartItems([]);
      }
      return;
    }

    try {
      setLoading(true);
      const response = await cartAPI.get(token);
      if (response.success) {
        setCartItems(response.data?.items || []);
        setCartSummary(response.data?.summary || {});
      } else if (response.error === 'NETWORK_ERROR') {
        console.log('Network error fetching cart, using cached data');
        // Keep existing cart items, don't clear them
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      // Fallback to localStorage
      const savedCart = localStorage.getItem('guest-cart');
      try {
        setCartItems(savedCart ? JSON.parse(savedCart) : []);
      } catch (e) {
        setCartItems([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCartSummary = async () => {
    if (!user || !token) return;
    
    try {
      const response = await cartAPI.getSummary(token);
      if (response.success) {
        setCartSummary(response.data || {});
      } else if (response.error !== 'NETWORK_ERROR') {
        console.error('Failed to fetch cart summary:', response.message);
      }
    } catch (error) {
      console.error('Failed to fetch cart summary:', error);
    }
  };

  useEffect(() => {
    if (user && token) {
      fetchCart();
      fetchCartSummary();
    } else {
      fetchCart(); // Load from localStorage
    }
  }, [user, token]);

  // Save to localStorage for guest users
  useEffect(() => {
    if (!user && cartItems.length >= 0) {
      localStorage.setItem('guest-cart', JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const addToCart = async (product) => {
    const productId = product.id || product._id;
    const quantity = product.quantity || 1;

    if (!user || !token) {
      // Guest user - use localStorage
      const existingIndex = cartItems.findIndex(item => item.productId === productId);
      
      if (existingIndex >= 0) {
        const updatedItems = [...cartItems];
        updatedItems[existingIndex].quantity += quantity;
        setCartItems(updatedItems);
        toast.success('Cart updated!');
      } else {
        const newItem = {
          productId,
          name: product.name,
          price: Number(product.price),
          image: product.images?.[0] || product.image || '',
          quantity: Number(quantity)
        };
        setCartItems([...cartItems, newItem]);
        toast.success('Item added to cart!');
      }
      return { success: true };
    }

    try {
      setLoading(true);
      const response = await cartAPI.add({ productId, quantity }, token);
      
      setCartItems(response.data?.items || []);
      setCartSummary(response.data?.summary || {});
      
      toast.success(response.message || 'Item added to cart!');
      return { success: true };
    } catch (error) {
      console.error('Failed to add to cart:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add to cart';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    if (!user || !token) {
      setCartItems(prev => prev.filter(item => item.productId !== productId));
      toast.success('Item removed from cart');
      return;
    }

    try {
      setLoading(true);
      const response = await cartAPI.remove(productId, token);
      setCartItems(response.data?.items || []);
      setCartSummary(response.data?.summary || {});
      toast.success('Item removed from cart');
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      toast.error('Failed to remove item');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (!user || !token) {
      setCartItems(prev =>
        prev.map(item =>
          item.productId === productId ? { ...item, quantity } : item
        )
      );
      return;
    }

    try {
      setLoading(true);
      const response = await cartAPI.update(productId, { quantity }, token);
      setCartItems(response.data?.items || []);
      setCartSummary(response.data?.summary || {});
    } catch (error) {
      console.error('Failed to update quantity:', error);
      toast.error('Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    if (!user || !token) {
      setCartItems([]);
      localStorage.removeItem('guest-cart');
      toast.success('Cart cleared');
      return;
    }

    try {
      setLoading(true);
      await cartAPI.clear(token);
      setCartItems([]);
      setCartSummary({});
      toast.success('Cart cleared');
    } catch (error) {
      console.error('Failed to clear cart:', error);
      toast.error('Failed to clear cart');
    } finally {
      setLoading(false);
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 0;
      return total + (price * quantity);
    }, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + Number(item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      cartSummary,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartCount,
      loading,
      fetchCart,
      fetchCartSummary
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
