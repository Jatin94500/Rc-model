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
import OrdersPage from '../user/pages/OrdersPage';
import OrderDetailPage from '../user/pages/OrderDetailPage';
import MobileOrderSuccessPage from './pages/MobileOrderSuccessPage';
import WishlistPage from '../user/pages/WishlistPage';
import NotificationsPage from '../user/pages/NotificationsPage';
import OrderTracking from '../user/pages/OrderTracking';
import ReviewsPage from '../user/pages/ReviewsPage';
import Contact from '../user/pages/Contact';
import About from '../user/pages/About';
import FAQ from '../user/pages/FAQ';
import ShippingPolicyPage from '../user/pages/ShippingPolicyPage';
import Profile from '../user/pages/Profile';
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
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/order/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/order-success/:orderId" element={<ProtectedRoute><MobileOrderSuccessPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/track-order" element={<OrderTracking />} />
        <Route path="/track/:orderId" element={<OrderTracking />} />
        <Route path="/reviews" element={<ProtectedRoute><ReviewsPage /></ProtectedRoute>} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/shipping" element={<ShippingPolicyPage />} />
        <Route path="/login" element={<MobileLoginPage />} />
        <Route path="/register" element={<MobileRegisterPage />} />
      </Routes>
    </MobileLayout>
  );
};

export default MobileApp;
