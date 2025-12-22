import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import NProgress from './utils/nprogress';
import { initGA, logPageView } from './utils/analytics';
import AppLoader from './components/AppLoader';
import AnnouncementBanner from './user/components/AnnouncementBanner';
import ScrollToTop from './user/components/ScrollToTop';
import './user/styles/layout-fixes.css';
import './user/styles/quick-fixes.css';
import './user/styles/pages-theme.css';
import './user/styles/tooltips.css';
import './user/styles/nprogress-custom.css';
import './utils/toast';
import 'react-tooltip/dist/react-tooltip.css';

const AdminApp = lazy(() => import('./admin/AdminApp'));
const MobileApp = lazy(() => import('./mobile/MobileApp'));
import { CartProvider } from './user/context/CartContext';
import { AuthProvider } from './user/context/AuthContext';
import { WishlistProvider } from './user/context/WishlistContext';
import { RecentlyViewedProvider } from './user/context/RecentlyViewedContext';
import { NotificationProvider } from './user/context/NotificationContext';
import { RealtimeProvider } from './user/context/RealtimeContext';
import Navbar from './user/components/Navbar';
import Footer from './user/components/Footer';
import Home from './user/pages/Home';
import Products from './user/pages/Products';
import CartPage from './user/pages/CartPage';
import Auth from './user/pages/Auth';
import Profile from './user/pages/Profile';
import ProductDetail from './user/pages/ProductDetail';
import CheckoutPage from './user/pages/CheckoutPage';
import Contact from './user/pages/Contact';
import About from './user/pages/About';
import FAQ from './user/pages/FAQ';
import OrdersPage from './user/pages/OrdersPage';
import OrderDetailPage from './user/pages/OrderDetailPage';
import OrderSuccessPage from './user/pages/OrderSuccessPage';
import WishlistPage from './user/pages/WishlistPage';
import ComparePage from './user/pages/ComparePage';
import ShippingPolicyPage from './user/pages/ShippingPolicyPage';
import ContactUs from './user/pages/ContactUs';
import ShippingPolicy from './user/pages/ShippingPolicy';
import TermsConditions from './user/pages/TermsConditions';
import RefundPolicy from './user/pages/RefundPolicy';
import PrivacyPolicy from './user/pages/PrivacyPolicy';
import ChatWidget from './user/components/ChatWidget';
import NotFoundPage from './user/pages/NotFoundPage';
import CategoryPage from './user/pages/CategoryPage';
import AuthSuccess from './user/pages/AuthSuccess';
import AuthCallback from './user/pages/AuthCallback';
import NotificationPrompt from './user/components/NotificationPrompt';
import ForgotPassword from './user/pages/ForgotPassword';
import ResetPassword from './user/pages/ResetPassword';
import OTPLogin from './user/pages/OTPLogin';
import OrderTracking from './user/pages/OrderTracking';
import NotificationsPage from './user/pages/NotificationsPage';
import ReviewsPage from './user/pages/ReviewsPage';
import DashboardPage from './user/pages/DashboardPage';
import SearchResultsPage from './user/pages/SearchResultsPage';
import AdminDashboard from './admin/components/Dashboard';
import ProductManagement from './admin/components/ProductManagement';
import OrderManagement from './admin/components/OrderManagement';
import AnalyticsDashboard from './admin/components/AnalyticsDashboard';
import CategoryManagement from './admin/components/CategoryManagement';
import BannerManagement from './admin/components/BannerManagement';
import UserManagement from './admin/components/UserManagement';
import CouponManagement from './admin/components/CouponManagement';
import Analytics from './admin/components/Analytics';
import ReviewManagement from './admin/components/ReviewManagement';
import Settings from './admin/components/Settings';
import HomePageDesigner from './admin/components/HomePageDesigner';
import PaymentMethodManagement from './admin/components/PaymentMethodManagement';
import TodaysDeals from './admin/components/TodaysDeals';
import TrendingProducts from './admin/components/TrendingProducts';
import FeaturedProducts from './admin/components/FeaturedProducts';
import ProtectedRoute from './user/components/ProtectedRoute';
import ErrorBoundary from './ErrorBoundary';

const LoadingFallback = () => <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100vh'}}><div className="spinner-border text-warning" role="status"><span className="visually-hidden">Loading...</span></div></div>;

const AppContent = () => {
  const location = useLocation();
  
  useEffect(() => {
    NProgress.start();
    logPageView(location.pathname);
    NProgress.done();
  }, [location]);
  
  return null;
};

function App() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initGA();
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    
    // Simulate initial load
    const timer = setTimeout(() => setLoading(false), 1500);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, []);

  if (loading) {
    return <AppLoader />;
  }

  return (
    <React.StrictMode>
      <HelmetProvider>
        <ErrorBoundary>
          <AuthProvider>
            <NotificationProvider>
              <RealtimeProvider>
                <RecentlyViewedProvider>
                  <WishlistProvider>
                    <CartProvider>
                      <Router>
                      <Toaster position="top-center" />
                      <AppContent />
                      <Suspense fallback={<LoadingFallback />}>
                        <Routes>
                          <Route path="/admin/*" element={<AdminApp />} />
                          {isMobile ? (
                            <Route path="*" element={<MobileApp />} />
                          ) : (
                            <>
                              <Route path="*" element={
                                <div className="app d-flex flex-column min-vh-100">
                                  <AnnouncementBanner />
                                  <Navbar />
                                  <main className="flex-grow-1">
                                    <Routes>
                                      <Route path="/" element={<Home />} />
                                      <Route path="/search" element={<SearchResultsPage />} />
                                      <Route path="/products" element={<Products />} />
                                      <Route path="/category/:category" element={<CategoryPage />} />
                                      <Route path="/category/:category/:subcategory" element={<CategoryPage />} />
                                      <Route path="/product/:id" element={<ProductDetail />} />
                                      <Route path="/cart" element={<CartPage />} />
                                      <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                                      <Route path="/login" element={<Auth />} />
                                      <Route path="/otp-login" element={<OTPLogin />} />
                                      <Route path="/auth/success" element={<AuthSuccess />} />
                                      <Route path="/auth/callback" element={<AuthCallback />} />
                                      <Route path="/forgot-password" element={<ForgotPassword />} />
                                      <Route path="/reset-password/:token" element={<ResetPassword />} />
                                      <Route path="/track-order" element={<OrderTracking />} />
                                      <Route path="/track/:orderId" element={<OrderTracking />} />
                                      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                                      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                                      <Route path="/account" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                                      <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                                      <Route path="/order/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
                                      <Route path="/order-success/:orderId" element={<ProtectedRoute><OrderSuccessPage /></ProtectedRoute>} />
                                      <Route path="/wishlist" element={<WishlistPage />} />
                                      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
                                      <Route path="/reviews" element={<ProtectedRoute><ReviewsPage /></ProtectedRoute>} />
                                      <Route path="/contact" element={<Contact />} />
                                      <Route path="/faq" element={<FAQ />} />
                                      <Route path="/compare" element={<ComparePage />} />
                                      <Route path="/shipping" element={<ShippingPolicyPage />} />
                                      <Route path="/about" element={<About />} />
                                      <Route path="/contact-us" element={<ContactUs />} />
                                      <Route path="/shipping-policy" element={<ShippingPolicy />} />
                                      <Route path="/terms-conditions" element={<TermsConditions />} />
                                      <Route path="/refund-policy" element={<RefundPolicy />} />
                                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                                      <Route path="*" element={<NotFoundPage />} />
                                    </Routes>
                                  </main>
                                  <ChatWidget />
                                  <NotificationPrompt />
                                  <ScrollToTop />
                                  <Footer />
                                </div>
                              } />
                            </>
                          )}
                        </Routes>
                      </Suspense>
                      </Router>
                    </CartProvider>
                  </WishlistProvider>
                </RecentlyViewedProvider>
              </RealtimeProvider>
            </NotificationProvider>
          </AuthProvider>
        </ErrorBoundary>
      </HelmetProvider>
    </React.StrictMode>
  );
}

export default App;
