import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import MobileLayout from './layouts/MobileLayout';
import MobileHomePageV2 from './pages/MobileHomePageV2';
import MobileProductsPage from './pages/MobileProductsPage';
import MobileCartPage from './pages/MobileCartPage';
import MobileProfilePage from './pages/MobileProfilePage';
import MobileProductDetailPage from './pages/MobileProductDetailPage';
import MobileCheckoutPage from './pages/MobileCheckoutPage';
import MobilePaymentPage from './pages/MobilePaymentPage';
import MobileOrderSuccessPage from './pages/MobileOrderSuccessPage';
import MobileOrdersPage from './pages/MobileOrdersPage';
import MobileWishlistPage from './pages/MobileWishlistPage';
import MobileNotificationsPage from './pages/MobileNotificationsPage';
import MobileReviewsPage from './pages/MobileReviewsPage';
import MobileTrackOrderPage from './pages/MobileTrackOrderPage';
import MobileSearchResultsPage from './pages/MobileSearchResultsPage';
import MobileLoginPage from './pages/MobileLoginPage';
import MobileRegisterPage from './pages/MobileRegisterPage';
import MobileOTPLogin from './pages/MobileOTPLogin';
import ProtectedRoute from '../user/components/ProtectedRoute';

const MobileApp = () => {
  useEffect(() => {
    document.body.classList.add('mobile-view');
    return () => document.body.classList.remove('mobile-view');
  }, []);

  return (
    <MobileLayout>
      <Routes>
        <Route path="/" element={<MobileHomePageV2 />} />
        <Route path="/search" element={<MobileSearchResultsPage />} />
        <Route path="/products" element={<MobileProductsPage />} />
        <Route path="/product/:id" element={<MobileProductDetailPage />} />
        <Route path="/cart" element={<ProtectedRoute><MobileCartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><MobileCheckoutPage /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><MobilePaymentPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><MobileProfilePage /></ProtectedRoute>} />
        <Route path="/account" element={<ProtectedRoute><MobileProfilePage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><MobileOrdersPage /></ProtectedRoute>} />
        <Route path="/order/:id" element={<ProtectedRoute><MobileOrdersPage /></ProtectedRoute>} />
        <Route path="/order-success/:orderId" element={<ProtectedRoute><MobileOrderSuccessPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<MobileWishlistPage />} />
        <Route path="/notifications" element={<ProtectedRoute><MobileNotificationsPage /></ProtectedRoute>} />
        <Route path="/track-order" element={<MobileTrackOrderPage />} />
        <Route path="/track/:orderId" element={<MobileTrackOrderPage />} />
        <Route path="/reviews" element={<ProtectedRoute><MobileReviewsPage /></ProtectedRoute>} />
        <Route path="/contact" element={<MobileHomePageV2 />} />
        <Route path="/about" element={<MobileHomePageV2 />} />
        <Route path="/faq" element={<MobileHomePageV2 />} />
        <Route path="/shipping" element={<MobileHomePageV2 />} />
        <Route path="/login" element={<MobileLoginPage />} />
        <Route path="/otp-login" element={<MobileOTPLogin />} />
        <Route path="/register" element={<MobileRegisterPage />} />
      </Routes>
    </MobileLayout>
  );
};

export default MobileApp;
