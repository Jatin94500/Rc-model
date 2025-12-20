import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import MobileSidebar from '../components/MobileSidebar';
import { ProductListSkeleton } from '../../components/ProductSkeleton';
import { getDatabase, ref, onValue } from 'firebase/database';

const MobileOrdersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'orders'), (snapshot) => {
      const data = snapshot.val() || {};
      const userOrders = Object.keys(data)
        .map(id => ({ id, ...data[id] }))
        .filter(o => o.userId === user.uid)
        .sort((a, b) => b.createdAt - a.createdAt);
      setOrders(userOrders);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  if (loading) {
    return (
      <div style={{paddingTop: '50px'}}>
        <MobileHeader title="My Orders" onMenuClick={() => setSidebarOpen(true)} isHomePage={false} />
        <div className="px-2 py-3">
          <ProductListSkeleton count={4} />
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '50px', minHeight: '100vh', background: '#f8f9fa', paddingBottom: '20px'}}>
      <MobileHeader title="My Orders" onMenuClick={() => setSidebarOpen(true)} isHomePage={false} />
      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="px-2 py-2">
        <div className="d-flex gap-1 mb-2 overflow-auto" style={{scrollbarWidth: 'none', msOverflowStyle: 'none'}}>
          {['all', 'pending', 'processing', 'shipped', 'delivered'].map(status => (
            <button
              key={status}
              className={`btn ${filter === status ? 'btn-warning' : 'btn-outline-secondary'} text-nowrap`}
              onClick={() => setFilter(status)}
              style={{fontSize: '0.75rem', padding: '4px 10px'}}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-4">
            <i className="fas fa-box-open text-muted mb-2" style={{fontSize: '2.5rem'}}></i>
            <p className="text-muted" style={{fontSize: '0.9rem'}}>No orders found</p>
            <Link to="/products" className="btn btn-warning btn-sm">Start Shopping</Link>
          </div>
        ) : (
          <AnimatePresence>
            {filteredOrders.map((order, idx) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link to={`/order/${order.id}`} className="text-decoration-none">
                  <div className="card mb-2 shadow-sm">
                <div className="card-body p-2">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="fw-bold" style={{fontSize: '0.85rem'}}>#{order.orderId || order.id.slice(-8)}</span>
                    <span className={`badge bg-${order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'}`} style={{fontSize: '0.7rem'}}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-muted mb-2" style={{fontSize: '0.75rem'}}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})}
                  </p>
                  <div className="d-flex align-items-center gap-1 mb-2">
                    {order.items?.slice(0, 3).map((item, idx) => (
                      <img key={idx} src={item.image} alt="" style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px'}} />
                    ))}
                    {order.items?.length > 3 && (
                      <span className="text-muted" style={{fontSize: '0.75rem'}}>+{order.items.length - 3}</span>
                    )}
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-success" style={{fontSize: '0.9rem'}}>₹{order.summary?.total?.toLocaleString()}</span>
                    <i className="fas fa-chevron-right text-muted" style={{fontSize: '0.8rem'}}></i>
                  </div>
                </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default MobileOrdersPage;
