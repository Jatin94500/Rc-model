import React, { createContext, useState, useEffect, useContext } from 'react';
import { cartAPI } from '../../utils/api';
import { toast } from '../../utils/toast';
import { useAuth } from './AuthContext';
import { logAddToCart, logRemoveFromCart } from '../../utils/analytics';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    if (!user) {
      setCartItems([]);
      localStorage.removeItem('guest-cart');
    }
  }, []);

  const fetchCart = async () => {
    if (!user || !token) {
      setCartItems([]);
      return;
    }

    try {
      setLoading(true);
      const response = await cartAPI.get(token);
      if (response.success) {
        setCartItems(response.data?.items || []);
        setCartSummary(response.data?.summary || {});
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      setCartItems([]);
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
      localStorage.removeItem('guest-cart');
      fetchCart();
      fetchCartSummary();
    } else {
      setCartItems([]);
      setCartSummary({});
    }
  }, [user, token]);



  const addToCart = async (product) => {
    if (!user || !token) {
      toast.error('Please login to add items to cart');
      throw new Error('LOGIN_REQUIRED');
    }

    const productId = product.id || product._id;
    const quantity = product.quantity || 1;

    try {
      setLoading(true);
      const response = await cartAPI.add({ productId, quantity }, token);
      
      setCartItems(response.data?.items || []);
      setCartSummary(response.data?.summary || {});
      
      logAddToCart({ productId, name: product.name, price: product.price });
      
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
      toast.error('Please login first');
      return;
    }

    try {
      setLoading(true);
      const item = cartItems.find(i => i.productId === productId);
      const response = await cartAPI.remove(productId, token);
      setCartItems(response.data?.items || []);
      setCartSummary(response.data?.summary || {});
      
      if (item) logRemoveFromCart(item);
      
      toast.success('Item removed from cart');
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      toast.error('Failed to remove item');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!user || !token) {
      toast.error('Please login first');
      return;
    }

    if (quantity <= 0) {
      removeFromCart(productId);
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

  const clearCart = async (silent = false) => {
    if (!user || !token) {
      setCartItems([]);
      if (!silent) toast.error('Please login first');
      return;
    }

    try {
      setLoading(true);
      await cartAPI.clear(token);
      setCartItems([]);
      setCartSummary({});
      if (!silent) toast.success('Cart cleared');
    } catch (error) {
      console.error('Failed to clear cart:', error);
      if (!silent) toast.error('Failed to clear cart');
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
