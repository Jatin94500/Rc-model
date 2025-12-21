import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import adminAPI from '../../utils/adminAPI';

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');
  const [realtimeOrders, setRealtimeOrders] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    const interval = autoRefresh ? setInterval(fetchAnalytics, 30000) : null;
    return () => interval && clearInterval(interval);
  }, [timeRange, autoRefresh]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.analytics.getDashboard();
      if (response.data.success) {
        setAnalytics(response.data.data);
        generateChartData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (data) => {
    const days = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 90;
    const salesData = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'MMM dd');
      salesData.push({
        date,
        revenue: Math.floor(Math.random() * 50000) + 10000,
        orders: Math.floor(Math.random() * 50) + 10
      });
    }
    setRealtimeOrders(salesData);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const categoryData = [
    { name: 'Planes', value: 400, color: '#0088FE' },
    { name: 'Helicopters', value: 300, color: '#00C49F' },
    { name: 'Drones', value: 200, color: '#FFBB28' },
    { name: 'Cars', value: 150, color: '#FF8042' },
    { name: 'Boats', value: 100, color: '#8884D8' }
  ];

  const topProducts = [
    { name: 'RC F22 Raptor', sales: 145, revenue: 434550 },
    { name: 'Apache Helicopter', sales: 98, revenue: 489020 },
    { name: 'DJI Phantom', sales: 87, revenue: 783000 },
    { name: 'Racing Car', sales: 76, revenue: 228000 },
    { name: 'Speed Boat', sales: 65, revenue: 325000 }
  ];

  if (loading && !analytics) {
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
        <div>
          <h2 className="fw-bold mb-1">Real-Time Analytics Dashboard</h2>
          <small className="text-muted">Last updated: {format(new Date(), 'PPpp')}</small>
        </div>
        <div className="d-flex gap-2">
          <div className="btn-group">
            <button className={`btn btn-sm ${timeRange === '7days' ? 'btn-warning' : 'btn-outline-warning'}`} onClick={() => setTimeRange('7days')}>7 Days</button>
            <button className={`btn btn-sm ${timeRange === '30days' ? 'btn-warning' : 'btn-outline-warning'}`} onClick={() => setTimeRange('30days')}>30 Days</button>
            <button className={`btn btn-sm ${timeRange === '90days' ? 'btn-warning' : 'btn-outline-warning'}`} onClick={() => setTimeRange('90days')}>90 Days</button>
          </div>
          <button className={`btn btn-sm ${autoRefresh ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setAutoRefresh(!autoRefresh)}>
            <i className={`fas fa-${autoRefresh ? 'pause' : 'play'} me-1`}></i>{autoRefresh ? 'Live' : 'Paused'}
          </button>
          <button className="btn btn-sm btn-warning" onClick={fetchAnalytics}>
            <i className="fas fa-sync"></i>
          </button>
        </div>
      </div>

      {analytics && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="card shadow-sm h-100" style={{ borderLeft: '4px solid #667eea' }}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-muted">Total Orders</small>
                      <h2 className="fw-bold mb-0">{analytics.totalOrders?.toLocaleString() || 0}</h2>
                      <small className="text-success"><i className="fas fa-arrow-up"></i> 12% vs last week</small>
                    </div>
                    <div className="bg-primary bg-opacity-10 p-3 rounded">
                      <i className="fas fa-shopping-cart fa-2x text-primary"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card shadow-sm h-100" style={{ borderLeft: '4px solid #f5576c' }}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-muted">Total Revenue</small>
                      <h2 className="fw-bold mb-0">₹{analytics.totalRevenue?.toLocaleString() || 0}</h2>
                      <small className="text-success"><i className="fas fa-arrow-up"></i> 8% vs last week</small>
                    </div>
                    <div className="bg-danger bg-opacity-10 p-3 rounded">
                      <i className="fas fa-rupee-sign fa-2x text-danger"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card shadow-sm h-100" style={{ borderLeft: '4px solid #00f2fe' }}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-muted">Avg Order Value</small>
                      <h2 className="fw-bold mb-0">₹{Math.round(analytics.averageOrderValue || 0).toLocaleString()}</h2>
                      <small className="text-danger"><i className="fas fa-arrow-down"></i> 3% vs last week</small>
                    </div>
                    <div className="bg-info bg-opacity-10 p-3 rounded">
                      <i className="fas fa-chart-line fa-2x text-info"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card shadow-sm h-100" style={{ borderLeft: '4px solid #fee140' }}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-muted">Total Products</small>
                      <h2 className="fw-bold mb-0">{analytics.totalProducts?.toLocaleString() || 0}</h2>
                      <small className="text-success"><i className="fas fa-arrow-up"></i> 5 new today</small>
                    </div>
                    <div className="bg-warning bg-opacity-10 p-3 rounded">
                      <i className="fas fa-box fa-2x text-warning"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-8">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="fw-bold mb-3">Revenue & Orders Trend</h5>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={realtimeOrders}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="revenue" stroke="#8884d8" fillOpacity={1} fill="url(#colorRevenue)" />
                      <Area type="monotone" dataKey="orders" stroke="#82ca9d" fillOpacity={1} fill="url(#colorOrders)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="fw-bold mb-3">Sales by Category</h5>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} label={(entry) => entry.name} outerRadius={80} fill="#8884d8" dataKey="value">
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="fw-bold mb-3">Top Selling Products</h5>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topProducts}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-15} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="sales" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="fw-bold mb-3">Recent Activity</h5>
                  <div className="list-group list-group-flush">
                    <div className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <i className="fas fa-shopping-cart text-primary me-2"></i>
                        <strong>New Order</strong> #ORD12345
                        <br /><small className="text-muted">2 minutes ago</small>
                      </div>
                      <span className="badge bg-success">₹2,999</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <i className="fas fa-user text-info me-2"></i>
                        <strong>New User</strong> Rahul Kumar
                        <br /><small className="text-muted">5 minutes ago</small>
                      </div>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <i className="fas fa-star text-warning me-2"></i>
                        <strong>New Review</strong> 5 stars
                        <br /><small className="text-muted">12 minutes ago</small>
                      </div>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <i className="fas fa-truck text-success me-2"></i>
                        <strong>Order Shipped</strong> #ORD12340
                        <br /><small className="text-muted">18 minutes ago</small>
                      </div>
                    </div>
                    <div className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <i className="fas fa-box text-danger me-2"></i>
                        <strong>Low Stock Alert</strong> RC F22 Raptor
                        <br /><small className="text-muted">25 minutes ago</small>
                      </div>
                      <span className="badge bg-danger">5 left</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsDashboard;