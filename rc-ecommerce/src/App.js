import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './user/styles/layout-fixes.css';
import './user/styles/quick-fixes.css';
import './user/styles/pages-theme.css';
import './utils/toast';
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
import Checkout from './user/pages/Checkout';
import Contact from './user/pages/Contact';
import About from './user/pages/About';
import FAQ from './user/pages/FAQ';
import OrdersPage from './user/pages/OrdersPage';
import OrderDetailPage from './user/pages/OrderDetailPage';
import WishlistPage from './user/pages/WishlistPage';
import ComparePage from './user/pages/ComparePage';
import ShippingPolicyPage from './user/pages/ShippingPolicyPage';
import ChatWidget from './user/components/ChatWidget';
import NotFoundPage from './user/pages/NotFoundPage';
import CategoryPage from './user/pages/CategoryPage';
import AuthSuccess from './user/pages/AuthSuccess';
import AuthCallback from './user/pages/AuthCallback';
import NotificationPrompt from './user/components/NotificationPrompt';
import ForgotPassword from './user/pages/ForgotPassword';
import ResetPassword from './user/pages/ResetPassword';
import OrderTracking from './user/pages/OrderTracking';
import NotificationsPage from './user/pages/NotificationsPage';
import ReviewsPage from './user/pages/ReviewsPage';
import DashboardPage from './user/pages/DashboardPage';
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
import AdminSidebar from './admin/components/Sidebar';
import AdminNavbar from './admin/components/AdminNavbar';
import AdminLogin from './admin/components/AdminLogin';
import AdminProtectedRoute from './admin/components/ProtectedRoute';
import ProtectedRoute from './user/components/ProtectedRoute';
import ErrorBoundary from './ErrorBoundary';

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  return (
    <div className="d-flex">
      <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-grow-1" style={{ marginLeft: '0' }}>
        <style>{`
          @media (min-width: 992px) {
            .admin-content { margin-left: 250px !important; }
          }
        `}</style>
        <AdminNavbar onToggleSidebar={() => setMobileOpen(true)} />
        <div className="admin-content p-3 p-md-4" style={{ minHeight: 'calc(100vh - 60px)', background: '#f8f9fa' }}>
          <Routes>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="homepage" element={<HomePageDesigner />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="todays-deals" element={<TodaysDeals />} />
            <Route path="trending" element={<TrendingProducts />} />
            <Route path="featured" element={<FeaturedProducts />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="banners" element={<BannerManagement />} />
            <Route path="coupons" element={<CouponManagement />} />
            <Route path="payment-methods" element={<PaymentMethodManagement />} />
            <Route path="reviews" element={<ReviewManagement />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="analytics-dashboard" element={<AnalyticsDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <React.StrictMode>
      <ErrorBoundary>
        <AuthProvider>
          <NotificationProvider>
            <RealtimeProvider>
              <RecentlyViewedProvider>
                <WishlistProvider>
                  <CartProvider>
                    <Router>
                      <Routes>
                        <Route path="/admin/login" element={<AdminLogin />} />
                        <Route path="/admin/*" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>} />
                        <Route path="*" element={
                          <div className="app d-flex flex-column min-vh-100">
                            <Navbar />
                            <main className="flex-grow-1">
                              <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/products" element={<Products />} />
                                <Route path="/category/:category" element={<CategoryPage />} />
                                <Route path="/category/:category/:subcategory" element={<CategoryPage />} />
                                <Route path="/product/:id" element={<ProductDetail />} />
                                <Route path="/cart" element={<CartPage />} />
                                <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                                <Route path="/login" element={<Auth />} />
                                <Route path="/auth/success" element={<AuthSuccess />} />
                                <Route path="/auth/callback" element={<AuthCallback />} />
                                <Route path="/forgot-password" element={<ForgotPassword />} />
                                <Route path="/reset-password/:token" element={<ResetPassword />} />
                                <Route path="/track-order" element={<OrderTracking />} />
                                <Route path="/track/:orderId" element={<OrderTracking />} />
                                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                                <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                                <Route path="/order/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
                                <Route path="/wishlist" element={<WishlistPage />} />
                                <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
                                <Route path="/reviews" element={<ProtectedRoute><ReviewsPage /></ProtectedRoute>} />
                                <Route path="/contact" element={<Contact />} />
                                <Route path="/faq" element={<FAQ />} />
                                <Route path="/compare" element={<ComparePage />} />
                                <Route path="/shipping" element={<ShippingPolicyPage />} />
                                <Route path="/about" element={<About />} />
                                <Route path="*" element={<NotFoundPage />} />
                              </Routes>
                            </main>
                            <ChatWidget />
                            <NotificationPrompt />
                            <Footer />
                          </div>
                        } />
                      </Routes>
                    </Router>
                  </CartProvider>
                </WishlistProvider>
              </RecentlyViewedProvider>
            </RealtimeProvider>
          </NotificationProvider>
        </AuthProvider>
      </ErrorBoundary>
    </React.StrictMode>
  );
}

export default App;
