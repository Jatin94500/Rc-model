import React, { useState, useEffect } from 'react';
import { analyticsAPI, realtimeAPI, usersAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import { useRealtime } from '../../user/context/RealtimeContext';
import { useNotifications } from '../../user/context/NotificationContext';
import toast from '../../utils/toast';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, token } = useAuth();
  const { metrics, isConnected, getSystemStatus } = useRealtime();
  const { unreadCount } = useNotifications();

  useEffect(() => {
    if (user && token) {
      fetchDashboardData();
    }
  }, [user, token]);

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

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const stats = [
    { 
      title: 'Total Products', 
      value: analytics?.overview?.totalProducts || 0, 
      icon: 'fas fa-box', 
      color: 'primary'
    },
    { 
      title: 'Total Orders', 
      value: analytics?.overview?.totalOrders || 0, 
      icon: 'fas fa-shopping-cart', 
      color: 'success'
    },
    { 
      title: 'Total Users', 
      value: analytics?.userStats?.totalUsers || analytics?.overview?.totalUsers || 0, 
      icon: 'fas fa-users', 
      color: 'info',
      subtitle: analytics?.userStats ? `${analytics.userStats.activeUsers} active` : null
    },
    { 
      title: 'Revenue', 
      value: `₹${(analytics?.overview?.totalRevenue || 0).toLocaleString()}`, 
      icon: 'fas fa-rupee-sign', 
      color: 'warning'
    }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Admin Dashboard</h2>
          <div className="d-flex align-items-center gap-3">
            <small className="text-muted">Welcome back, {user?.name}</small>
            {isConnected && (
              <span className="badge bg-success">
                <i className="fas fa-circle me-1"></i>Live
              </span>
            )}
            {unreadCount > 0 && (
              <span className="badge bg-warning text-dark">
                <i className="fas fa-bell me-1"></i>{unreadCount} notifications
              </span>
            )}
          </div>
        </div>
        <div className="d-flex gap-2">
          <span className={`badge ${getSystemStatus() === 'healthy' ? 'bg-success' : 'bg-danger'}`}>
            System {getSystemStatus()}
          </span>
          <button className="btn btn-outline-warning btn-sm" onClick={fetchDashboardData}>
            <i className="fas fa-sync-alt me-1"></i>Refresh
          </button>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="row g-4 mb-4">
        {stats.map((stat, index) => (
          <div key={index} className="col-md-3">
            <div className={`card border-0 shadow-sm border-start border-${stat.color} border-4 dashboard-stat-card`}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted mb-1">{stat.title}</p>
                    <h3 className="mb-0 fw-bold">{stat.value}</h3>
                    {stat.subtitle && (
                      <small className="text-success">{stat.subtitle}</small>
                    )}
                    {metrics && stat.title === 'Total Users' && metrics.activeUsers > 0 && (
                      <small className="text-success d-block">{metrics.activeUsers} online now</small>
                    )}
                  </div>
                  <div className={`bg-${stat.color} bg-opacity-10 p-3 rounded`}>
                    <i className={`${stat.icon} fs-2 text-${stat.color}`}></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Metrics and User Stats */}
      <div className="row g-4 mb-4">
        {metrics && (
          <div className="col-md-4">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white">
                <h6 className="mb-0 fw-bold">Real-time Metrics</h6>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-2">
                  <span>Active Users:</span>
                  <strong className="text-success">{metrics.activeUsers || 0}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Page Views:</span>
                  <strong>{metrics.pageViews || 0}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Cart Additions:</span>
                  <strong className="text-warning">{metrics.cartAdditions || 0}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {analytics?.userStats && (
          <div className="col-md-4">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white">
                <h6 className="mb-0 fw-bold">User Statistics</h6>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-2">
                  <span>Active Users:</span>
                  <strong className="text-success">{analytics.userStats.activeUsers || 0}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>New This Month:</span>
                  <strong className="text-info">{analytics.userStats.newUsersThisMonth || 0}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Growth Rate:</span>
                  <strong className="text-warning">{analytics.userStats.userGrowthRate || 0}%</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      {analytics?.recentOrders?.length > 0 && (
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white">
            <h5 className="mb-0 fw-bold">Recent Orders</h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="fw-bold">#{order.orderId}</td>
                      <td>{order.shipping?.name || 'Guest'}</td>
                      <td className="fw-bold text-success">₹{order.summary?.total?.toLocaleString()}</td>
                      <td>
                        <span className={`badge bg-${
                          order.status === 'delivered' ? 'success' : 
                          order.status === 'shipped' ? 'info' : 
                          order.status === 'cancelled' ? 'danger' : 'warning'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;