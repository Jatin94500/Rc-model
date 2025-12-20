import React, { createContext, useContext, useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { auth } from '../utils/firebase';
import { getDatabase, ref, get } from 'firebase/database';
import AdminLogin from './components/AdminLogin';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import OrderManagement from './components/OrderManagement';
import Analytics from './components/Analytics';
import CategoryManagement from './components/CategoryManagement';
import BannerManagement from './components/BannerManagement';
import UserManagement from './components/UserManagement';
import CouponManagement from './components/CouponManagement';
import ReviewManagement from './components/ReviewManagement';
import Settings from './components/Settings';
import HomePageDesigner from './components/HomePageDesigner';
import MobileHomeDesigner from './components/MobileHomeDesigner';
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
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setAdmin(null);
        localStorage.removeItem('adminToken');
        setToken(null);
        setLoading(false);
        return;
      }

      try {
        const idToken = await user.getIdToken();
        localStorage.setItem('adminToken', idToken);
        setToken(idToken);
        
        const db = getDatabase();
        const userRef = ref(db, `users/${user.uid}`);
        const snapshot = await get(userRef);
        
        if (snapshot.exists() && snapshot.val().role === 'admin') {
          setAdmin({ ...snapshot.val(), uid: user.uid });
        } else {
          setAdmin(null);
          localStorage.removeItem('adminToken');
          await auth.signOut();
        }
      } catch (err) {
        console.error('Admin auth error:', err);
        setAdmin(null);
        localStorage.removeItem('adminToken');
        setToken(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      localStorage.removeItem('adminToken');
      setToken(null);
      setAdmin(null);
      await auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, token, logout }}>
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
            <Route path="dashboard" element={<Dashboard />} />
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
        <Route path="login" element={<AdminLogin />} />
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