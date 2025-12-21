import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';
import { analyticsAPI, realtimeAPI, usersAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import { useRealtime } from '../../user/context/RealtimeContext';
import { useNotifications } from '../../user/context/NotificationContext';
import toast from '../../utils/toast';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState([]);
  const { user, token } = useAuth();
  const { metrics, isConnected, getSystemStatus } = useRealtime();
  const { unreadCount } = useNotifications();

  useEffect(() => {
    if (user && token) {
      fetchDashboardData();
    }
  }, [user, token]);

  useEffect(() => {
    if (analytics) {
      generateSalesData();
    }
  }, [analytics]);

  const fetchDashboardData = async () => {
    if (!token) return;
    try {
      const [dashboardResponse, userStatsResponse] = await Promise.all([
        analyticsAPI.getDashboard(token),
        usersAPI.getStats(token)
      ]);
      setAnalytics({
        ...dashboardResponse.data,
        userStats: userStatsResponse.data
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const generateSalesData = () => {
    if (analytics?.salesData && analytics.salesData.length > 0) {
      setSalesData(analytics.salesData.map(item => ({
        date: format(new Date(item.date), 'MMM dd'),
        sales: item.revenue || 0,
        orders: item.orders || 0
      })));
    } else {
      const data = [];
      for (let i = 6; i >= 0; i--) {
        data.push({
          date: format(subDays(new Date(), i), 'MMM dd'),
          sales: 0,
          orders: 0
        });
      }
      setSalesData(data);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );
  }

  const stats = [
    { title: 'Total Revenue', value: `₹${(analytics?.overview?.totalRevenue || 0).toLocaleString()}`, icon: 'fas fa-rupee-sign', color: 'success', change: '+12.5%', trend: 'up' },
    { title: 'Total Orders', value: analytics?.overview?.totalOrders || 0, icon: 'fas fa-shopping-cart', color: 'primary', change: '+8.2%', trend: 'up' },
    { title: 'Total Users', value: analytics?.userStats?.totalUsers || analytics?.overview?.totalUsers || 0, icon: 'fas fa-users', color: 'info', change: '+15.3%', trend: 'up' },
    { title: 'Total Products', value: analytics?.overview?.totalProducts || 0, icon: 'fas fa-box', color: 'warning', change: '+5 new', trend: 'up' }
  ];

  const quickActions = [
    { title: 'Add Product', icon: 'fas fa-plus-circle', color: 'primary', link: '/admin/products' },
    { title: 'View Orders', icon: 'fas fa-list', color: 'success', link: '/admin/orders' },
    { title: 'Manage Users', icon: 'fas fa-users-cog', color: 'info', link: '/admin/users' },
    { title: 'Analytics', icon: 'fas fa-chart-line', color: 'warning', link: '/admin/analytics' }
  ];

  const recentActivity = [
    { type: 'order', text: 'New order #12345 placed', time: '2 min ago', icon: 'fa-shopping-cart', color: 'success' },
    { type: 'user', text: 'New user registered: Rahul K.', time: '5 min ago', icon: 'fa-user-plus', color: 'info' },
    { type: 'product', text: 'Product stock low: RC F22', time: '12 min ago', icon: 'fa-exclamation-triangle', color: 'warning' },
    { type: 'review', text: 'New 5-star review received', time: '18 min ago', icon: 'fa-star', color: 'warning' },
    { type: 'order', text: 'Order #12340 shipped', time: '25 min ago', icon: 'fa-truck', color: 'primary' }
  ];

  const topProducts = [
    { name: 'RC F22 Raptor', sales: 145, revenue: 434550, stock: 23 },
    { name: 'Apache Helicopter', sales: 98, revenue: 489020, stock: 15 },
    { name: 'DJI Phantom Drone', sales: 87, revenue: 783000, stock: 8 },
    { name: 'Racing Car Pro', sales: 76, revenue: 228000, stock: 34 }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">📊 Admin Dashboard</h2>
          <small className="text-muted">Welcome back, {user?.name} | {format(new Date(), 'PPP')}</small>
        </div>
        <div className="d-flex gap-2 align-items-center">
          {isConnected && <span className="badge bg-success"><i className="fas fa-circle me-1"></i>Live</span>}
          {unreadCount > 0 && <span className="badge bg-danger">{unreadCount} <i className="fas fa-bell"></i></span>}
          <button className="btn btn-warning btn-sm" onClick={fetchDashboardData}>
            <i className="fas fa-sync-alt"></i>
          </button>
        </div>
      </div>
      
      <div className="row g-3 mb-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="col-md-3">
            <div className="card shadow-sm border-0 h-100" style={{borderLeft: `4px solid var(--bs-${stat.color})`}}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <small className="text-muted text-uppercase">{stat.title}</small>
                    <h3 className="fw-bold mb-0 mt-1">{stat.value}</h3>
                    <small className={`text-${stat.trend === 'up' ? 'success' : 'danger'}`}>
                      <i className={`fas fa-arrow-${stat.trend}`}></i> {stat.change}
                    </small>
                  </div>
                  <div className={`bg-${stat.color} bg-opacity-10 p-3 rounded-circle`}>
                    <i className={`${stat.icon} fs-4 text-${stat.color}`}></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">Sales Overview</h5>
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-secondary active">7D</button>
                <button className="btn btn-outline-secondary">30D</button>
                <button className="btn btn-outline-secondary">90D</button>
              </div>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d6efd" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0d6efd" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip contentStyle={{background: '#fff', border: '1px solid #ddd', borderRadius: '8px'}} />
                  <Area type="monotone" dataKey="sales" stroke="#0d6efd" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white border-0">
              <h5 className="fw-bold mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="row g-2">
                {quickActions.map((action, idx) => (
                  <div key={idx} className="col-6">
                    <a href={action.link} className="text-decoration-none">
                      <div className={`card border-0 bg-${action.color} bg-opacity-10 text-center p-3 h-100 hover-shadow`} style={{cursor: 'pointer'}}>
                        <i className={`${action.icon} fs-2 text-${action.color} mb-2`}></i>
                        <small className="fw-semibold text-dark">{action.title}</small>
                      </div>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white border-0">
              <h5 className="fw-bold mb-0">Top Selling Products</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th>Sales</th>
                      <th>Revenue</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product, idx) => (
                      <tr key={idx}>
                        <td className="fw-semibold">{product.name}</td>
                        <td><span className="badge bg-primary">{product.sales}</span></td>
                        <td className="text-success fw-bold">₹{product.revenue.toLocaleString()}</td>
                        <td><span className={`badge bg-${product.stock < 10 ? 'danger' : 'success'}`}>{product.stock}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white border-0">
              <h5 className="fw-bold mb-0">Recent Activity</h5>
            </div>
            <div className="card-body" style={{maxHeight: '350px', overflowY: 'auto'}}>
              <div className="timeline">
                {recentActivity.map((activity, idx) => (
                  <div key={idx} className="d-flex mb-3">
                    <div className={`bg-${activity.color} bg-opacity-10 p-2 rounded-circle me-3`} style={{width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <i className={`fas ${activity.icon} text-${activity.color}`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <p className="mb-0 fw-semibold">{activity.text}</p>
                      <small className="text-muted">{activity.time}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {analytics?.recentOrders?.length > 0 && (
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white border-0">
            <h5 className="fw-bold mb-0">Recent Orders</h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentOrders.slice(0, 5).map((order) => (
                    <tr key={order._id}>
                      <td className="fw-bold text-primary">#{order.orderId}</td>
                      <td>{order.shipping?.name || 'Guest'}</td>
                      <td className="fw-bold text-success">₹{order.summary?.total?.toLocaleString()}</td>
                      <td><span className={`badge bg-${order.payment?.method === 'cod' ? 'warning' : 'success'}`}>{order.payment?.method?.toUpperCase()}</span></td>
                      <td>
                        <span className={`badge bg-${
                          order.status === 'delivered' ? 'success' : 
                          order.status === 'shipped' ? 'info' : 
                          order.status === 'cancelled' ? 'danger' : 'warning'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td><small>{new Date(order.createdAt).toLocaleDateString()}</small></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .hover-shadow:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important; transition: all 0.3s; }
      `}</style>
    </div>
  );
};

export default Dashboard;