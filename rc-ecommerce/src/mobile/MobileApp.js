import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import MobileLayout from './layouts/MobileLayout';
import MobileHomePage from './pages/MobileHomePage';
import MobileProductsPage from './pages/MobileProductsPage';
import MobileCartPage from './pages/MobileCartPage';
import MobileProfilePage from './pages/MobileProfilePage';
import MobileProductDetailPage from './pages/MobileProductDetailPage';
import MobileCheckoutPage from './pages/MobileCheckoutPage';
import MobilePaymentPage from './pages/MobilePaymentPage';
import MobileOrderSuccessPage from './pages/MobileOrderSuccessPage';
import MobileOrdersPage from './pages/MobileOrdersPage';
import MobileWishlistPage from './pages/MobileWishlistPage';
import MobileLoginPage from './pages/MobileLoginPage';
import MobileRegisterPage from './pages/MobileRegisterPage';
import ProtectedRoute from '../user/components/ProtectedRoute';

const MobileApp = () => {
  useEffect(() => {
    document.body.classList.add('mobile-view');
    return () => document.body.classList.remove('mobile-view');
  }, []);

  return (
    <MobileLayout>
      <Routes>
        <Route path="/" element={<MobileHomePage />} />
        <Route path="/products" element={<MobileProductsPage />} />
        <Route path="/product/:id" element={<MobileProductDetailPage />} />
        <Route path="/cart" element={<ProtectedRoute><MobileCartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><MobileCheckoutPage /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><MobilePaymentPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><MobileProfilePage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><MobileOrdersPage /></ProtectedRoute>} />
        <Route path="/order/:id" element={<ProtectedRoute><MobileProfilePage /></ProtectedRoute>} />
        <Route path="/order-success/:orderId" element={<ProtectedRoute><MobileOrderSuccessPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<MobileWishlistPage />} />
        <Route path="/notifications" element={<ProtectedRoute><MobileProfilePage /></ProtectedRoute>} />
        <Route path="/track-order" element={<MobileProfilePage />} />
        <Route path="/track/:orderId" element={<MobileProfilePage />} />
        <Route path="/reviews" element={<ProtectedRoute><MobileProfilePage /></ProtectedRoute>} />
        <Route path="/contact" element={<MobileHomePage />} />
        <Route path="/about" element={<MobileHomePage />} />
        <Route path="/faq" element={<MobileHomePage />} />
        <Route path="/shipping" element={<MobileHomePage />} />
        <Route path="/login" element={<MobileLoginPage />} />
        <Route path="/register" element={<MobileRegisterPage />} />
      </Routes>
    </MobileLayout>
  );
};

export default MobileApp;
