import React, { createContext, useContext, useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLoginPage from './pages/AdminLoginPage';
import SetupAdminPage from './pages/SetupAdminPage';
import Dashboard from './components/Dashboard';
import SupportDashboard from './components/SupportDashboard';
import OperationsDashboard from './components/OperationsDashboard';
import FinanceDashboard from './components/FinanceDashboard';
import RiskDashboard from './components/RiskDashboard';
import ProductManagement from './components/ProductManagement';
import OrderManagement from './components/OrderManagement';
import Analytics from './components/Analytics';
import CategoryManagement from './components/CategoryManagement';
import BannerManagement from './components/BannerManagement';
import UserManagement from './components/UserManagement';
import AdminManagement from './components/AdminManagement';
import CouponManagement from './components/CouponManagement';
import ReviewManagement from './components/ReviewManagement';
import Settings from './components/Settings';
import HomePageDesigner from './components/HomePageDesigner';
import MobileHomeDesignerV2 from './components/MobileHomeDesignerV2';
import PaymentMethodManagement from './components/PaymentMethodManagement';
import NotificationManager from './components/NotificationManager';
import TodaysDeals from './components/TodaysDeals';
import FeaturedProducts from './components/FeaturedProducts';
import InventoryManagement from './components/InventoryManagement';
import ExportData from './components/ExportData';
import OfferManagement from './components/OfferManagement';
import SalesFeaturesControl from './components/SalesFeaturesControl';
import HomePageBanners from './components/HomePageBanners';
import OfferBannerManagement from './components/OfferBannerManagement';
import PackingSlip from './components/PackingSlip';
import AdminSidebar from './components/Sidebar';
import AdminNavbar from './components/AdminNavbar';
import './admin-navbar.css';

// Admin Auth Context
const AdminAuthContext = createContext({ admin: null, loading: true, token: null, logout: () => {} });
const useAdminAuth = () => useContext(AdminAuthContext);

const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('adminToken'));

  useEffect(() => {
    const storedAdmin = localStorage.getItem('adminUser');
    const storedToken = localStorage.getItem('adminToken');
    
    if (storedAdmin && storedToken) {
      try {
        setAdmin(JSON.parse(storedAdmin));
        setToken(storedToken);
      } catch (error) {
        console.error('Error parsing admin data:', error);
        localStorage.removeItem('adminUser');
        localStorage.removeItem('adminToken');
      }
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setToken(null);
    setAdmin(null);
    window.location.href = '/admin/login';
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, token, logout, setAdmin, setToken }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

// Protected Route
const AdminProtectedRoute = ({ children }) => {
  const { admin, loading } = useAdminAuth();

  if (loading) return <div className="d-flex justify-content-center align-items-center min-vh-100"><div className="spinner-border text-warning"></div></div>;
  return admin ? children : <Navigate to="/admin/login" replace />;
};

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { admin } = useAdminAuth();

  const getDashboard = () => {
    const role = admin?.role;
    if (role === 'support') return <SupportDashboard />;
    if (role === 'ops_admin') return <OperationsDashboard />;
    if (role === 'finance') return <FinanceDashboard />;
    if (role === 'risk_analyst') return <RiskDashboard />;
    return <Dashboard />;
  };
  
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
            <Route path="/" element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={getDashboard()} />
            <Route path="homepage" element={<HomePageDesigner />} />
            <Route path="mobile-homepage" element={<MobileHomeDesignerV2 />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="packing-slips" element={<PackingSlip />} />
            <Route path="offer-banners" element={<OfferBannerManagement />} />
            <Route path="coupons" element={<CouponManagement />} />
            <Route path="reviews" element={<ReviewManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="admins" element={<AdminManagement />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const AdminApp = () => {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="setup" element={<SetupAdminPage />} />
        <Route path="login" element={<AdminLoginPage />} />
        <Route path="*" element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        } />
      </Routes>
    </AdminAuthProvider>
  );
};

export default AdminApp;
export { useAdminAuth, AdminProtectedRoute, AdminAuthProvider };