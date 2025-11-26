import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useRealtime } from '../context/RealtimeContext';
import LoadingSpinner from '../components/LoadingSpinner';

const DashboardPage = () => {
  const { user, userDashboard, fetchUserDashboard } = useAuth();
  const { unreadCount } = useNotifications();
  const { metrics, isConnected } = useRealtime();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && !userDashboard) {
      fetchUserDashboard();
    }
    setLoading(false);
  }, [user, userDashboard]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h4>Please login to view your dashboard</h4>
        <Link to="/login" className="btn btn-warning mt-3">Login</Link>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  const quickStats = [
    {
      title: 'Total Orders',
      value: userDashboard?.stats?.totalOrders || 0,
      icon: 'fa-shopping-bag',
      color: 'primary',
      link: '/orders'
    },
    {
      title: 'Total Spent',
      value: `₹${userDashboard?.stats?.totalSpent?.toLocaleString() || 0}`,
      icon: 'fa-rupee-sign',
      color: 'success',
      link: '/orders'
    },
    {
      title: 'Wishlist Items',
      value: userDashboard?.stats?.wishlistItems || 0,
      icon: 'fa-heart',
      color: 'danger',
      link: '/wishlist'
    },
    {
      title: 'Reviews Given',
      value: userDashboard?.stats?.reviewsGiven || 0,
      icon: 'fa-star',
      color: 'warning',
      link: '/reviews'
    }
  ];

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          {/* Header */}
          <div className="dashboard-welcome-header">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="fw-bold mb-1">Welcome back, {user.name}!</h2>
                <p className="mb-0 opacity-75">Here's what's happening with your account</p>
              </div>
              <div className="d-flex align-items-center gap-3">
                {isConnected && (
                  <span className="badge bg-success">
                    <i className="fas fa-circle me-1"></i>Live
                  </span>
                )}
                {unreadCount > 0 && (
                  <Link to="/notifications" className="btn btn-outline-light position-relative">
                    <i className="fas fa-bell"></i>
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {unreadCount}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="row g-4 mb-5">
            {quickStats.map((stat, index) => (
              <div key={index} className="col-md-3">
                <Link to={stat.link} className="text-decoration-none">
                  <div className={`dashboard-stat-card card h-100 bg-${stat.color} text-white`}>
                    <div className="card-body">
                      <i className={`fas ${stat.icon} display-4 mb-3`}></i>
                      <h3 className="fw-bold">{stat.value}</h3>
                      <p className="mb-0">{stat.title}</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div className="row g-4">
            {/* Recent Orders */}
            <div className="col-md-6">
              <div className="card border-0 shadow-sm profile-content-card">
                <div className="card-header bg-white">
                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0 fw-bold">Recent Orders</h5>
                    <Link to="/orders" className="btn btn-sm btn-outline-warning">
                      View All
                    </Link>
                  </div>
                </div>
                <div className="card-body">
                  {userDashboard?.recentOrders?.length > 0 ? (
                    userDashboard.recentOrders.slice(0, 3).map(order => (
                      <div key={order.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <div>
                          <h6 className="mb-1">#{order.orderId}</h6>
                          <small className="text-muted">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                        <div className="text-end">
                          <span className={`badge bg-${
                            order.status === 'delivered' ? 'success' : 
                            order.status === 'shipped' ? 'info' : 
                            order.status === 'processing' ? 'warning' : 'secondary'
                          }`}>
                            {order.status}
                          </span>
                          <div className="fw-bold">₹{order.total?.toLocaleString()}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <i className="fas fa-shopping-bag display-1 text-muted mb-3"></i>
                      <p className="text-muted">No orders yet</p>
                      <Link to="/products" className="btn btn-warning">
                        Start Shopping
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="col-md-6">
              <div className="card border-0 shadow-sm profile-content-card">
                <div className="card-header bg-white">
                  <h5 className="mb-0 fw-bold">Quick Actions</h5>
                </div>
                <div className="card-body">
                  <div className="d-grid gap-2">
                    {userDashboard?.quickActions?.map(action => (
                      <Link 
                        key={action.id} 
                        to={action.url} 
                        className="btn btn-outline-warning d-flex align-items-center"
                      >
                        <i className={`fas ${action.icon} me-2`}></i>
                        {action.title}
                        {action.badge && (
                          <span className="badge bg-danger ms-auto">{action.badge}</span>
                        )}
                      </Link>
                    )) || (
                      <>
                        <Link to="/products" className="btn btn-outline-warning d-flex align-items-center">
                          <i className="fas fa-shopping-bag me-2"></i>
                          Browse Products
                        </Link>
                        <Link to="/wishlist" className="btn btn-outline-warning d-flex align-items-center">
                          <i className="fas fa-heart me-2"></i>
                          View Wishlist
                          {userDashboard?.stats?.wishlistItems > 0 && (
                            <span className="badge bg-danger ms-auto">
                              {userDashboard.stats.wishlistItems}
                            </span>
                          )}
                        </Link>
                        <Link to="/profile" className="btn btn-outline-warning d-flex align-items-center">
                          <i className="fas fa-user me-2"></i>
                          Edit Profile
                        </Link>
                        <Link to="/orders" className="btn btn-outline-warning d-flex align-items-center">
                          <i className="fas fa-truck me-2"></i>
                          Track Orders
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Summary */}
          <div className="row mt-4">
            <div className="col-12">
              <div className="card border-0 shadow-sm profile-content-card">
                <div className="card-header bg-white">
                  <h5 className="mb-0 fw-bold">Account Summary</h5>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-4">
                      <div className="text-center">
                        <img 
                          src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ffc107&color=000`}
                          alt="Profile"
                          className="rounded-circle mb-3"
                          style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                        />
                        <h6 className="fw-bold">{user.name}</h6>
                        <p className="text-muted small">{user.email}</p>
                        {user.role === 'admin' && (
                          <span className="badge bg-warning text-dark">Admin</span>
                        )}
                      </div>
                    </div>
                    <div className="col-md-8">
                      <div className="row">
                        <div className="col-6">
                          <h6 className="text-muted">Member Since</h6>
                          <p className="fw-bold">
                            {new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long'
                            })}
                          </p>
                        </div>
                        <div className="col-6">
                          <h6 className="text-muted">Last Login</h6>
                          <p className="fw-bold">
                            {user.lastLogin ? 
                              new Date(user.lastLogin).toLocaleDateString() : 
                              'Today'
                            }
                          </p>
                        </div>
                        <div className="col-6">
                          <h6 className="text-muted">Saved Addresses</h6>
                          <p className="fw-bold">{user.addresses?.length || 0}</p>
                        </div>
                        <div className="col-6">
                          <h6 className="text-muted">Loyalty Points</h6>
                          <p className="fw-bold text-warning">
                            {userDashboard?.stats?.loyaltyPoints || 0} pts
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;