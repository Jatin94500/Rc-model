import React, { useState, useEffect } from 'react';
import adminAPI from '../../utils/adminAPI';

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.analytics.getDashboard();
      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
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

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Analytics Dashboard</h2>
        <button className="btn btn-warning" onClick={fetchAnalytics}>
          <i className="fas fa-sync me-2"></i>Refresh
        </button>
      </div>

      {analytics && (
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card bg-gradient text-white h-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Total Orders</h6>
                    <h2 className="mb-0">{analytics.totalOrders?.toLocaleString() || 0}</h2>
                  </div>
                  <div className="text-end">
                    <i className="fas fa-shopping-cart fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card bg-gradient text-white h-100" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Total Revenue</h6>
                    <h2 className="mb-0">₹{analytics.totalRevenue?.toLocaleString() || 0}</h2>
                  </div>
                  <div className="text-end">
                    <i className="fas fa-rupee-sign fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card bg-gradient text-white h-100" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Avg Order Value</h6>
                    <h2 className="mb-0">₹{Math.round(analytics.averageOrderValue || 0).toLocaleString()}</h2>
                  </div>
                  <div className="text-end">
                    <i className="fas fa-chart-line fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card bg-gradient text-white h-100" style={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Total Products</h6>
                    <h2 className="mb-0">{analytics.totalProducts?.toLocaleString() || 0}</h2>
                  </div>
                  <div className="text-end">
                    <i className="fas fa-box fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;