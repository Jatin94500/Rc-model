import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { analyticsAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import toast from '../../utils/toast';

const RiskDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await analyticsAPI.getDashboard(localStorage.getItem('adminToken'));
      setStats(res.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="d-flex justify-content-center p-5"><div className="spinner-border text-warning"></div></div>;

  const riskStats = [
    { title: 'Flagged Orders', value: 0, icon: 'flag', color: 'danger' },
    { title: 'Blocked Users', value: 0, icon: 'user-slash', color: 'warning' },
    { title: 'Total Users', value: stats?.summary?.totalUsers || 0, icon: 'users', color: 'info' },
    { title: 'Fraud Alerts', value: 0, icon: 'exclamation-circle', color: 'dark' }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1"><i className="fas fa-shield-alt text-danger"></i> Risk Analysis Dashboard</h2>
          <small className="text-muted">Welcome, {user?.displayName || user?.email} | {format(new Date(), 'PPP')}</small>
        </div>
        <button className="btn btn-warning btn-sm" onClick={fetchStats}><i className="fas fa-sync-alt"></i></button>
      </div>

      <div className="row g-3 mb-4">
        {riskStats.map((stat, idx) => (
          <div key={idx} className="col-md-3">
            <div className="card shadow-sm border-0" style={{borderLeft: `4px solid var(--bs-${stat.color})`}}>
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <small className="text-muted text-uppercase">{stat.title}</small>
                    <h3 className="fw-bold mb-0 mt-1">{stat.value}</h3>
                  </div>
                  <div className={`bg-${stat.color} bg-opacity-10 p-3 rounded-circle`}>
                    <i className={`fas fa-${stat.icon} fs-4 text-${stat.color}`}></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-header bg-white"><h5 className="fw-bold mb-0">Quick Actions</h5></div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <a href="/admin/users" className="btn btn-outline-danger text-start"><i className="fas fa-user-shield me-2"></i>Monitor Users</a>
                <a href="/admin/orders" className="btn btn-outline-warning text-start"><i className="fas fa-search me-2"></i>Review Orders</a>
                <button className="btn btn-outline-dark text-start"><i className="fas fa-ban me-2"></i>Blocked Accounts</button>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-header bg-white"><h5 className="fw-bold mb-0">Recent Activity</h5></div>
            <div className="card-body" style={{maxHeight: '300px', overflowY: 'auto'}}>
              {stats?.recentOrders?.slice(0, 5).map(order => (
                <div key={order._id} className="d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
                  <div>
                    <div className="fw-bold">#{order.orderId}</div>
                    <small className="text-muted">{order.shipping?.name}</small>
                  </div>
                  <span className="badge bg-success">Clean</span>
                </div>
              )) || <p className="text-muted text-center">No activity</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskDashboard;
