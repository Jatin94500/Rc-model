import React, { useState, useEffect } from 'react';
import { useAuth } from '../../user/context/AuthContext';
import toast from '../../utils/toast';

const SalesFeaturesControl = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('flashSale');
  const [flashSale, setFlashSale] = useState({ enabled: false, title: '', discount: 50, endTime: 24, products: [] });
  const [bundles, setBundles] = useState([]);
  const [newBundle, setNewBundle] = useState({ name: '', products: [], discount: 0, savings: 0, enabled: true });
  const [priceDrops, setPriceDrops] = useState([]);
  const [newPriceDrop, setNewPriceDrop] = useState({ productId: '', oldPrice: 0, newPrice: 0, endDate: 7, enabled: true });
  const [seasonal, setSeasonal] = useState([]);
  const [newSeasonal, setNewSeasonal] = useState({ title: '', description: '', discount: 0, endDate: Date.now() + 7*24*60*60*1000, enabled: true });
  const [loyalty, setLoyalty] = useState({ enabled: true, pointsPerRupee: 1, rupeesPerPoint: 0.1 });
  const [shippingThreshold, setShippingThreshold] = useState({ enabled: true, amount: 999 });
  const [urgencyTriggers, setUrgencyTriggers] = useState({ enabled: true, showViewers: true, showSoldCount: true, showLowStock: true, showTimer: true });
  const [socialProof, setSocialProof] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = await user.getIdToken();
      
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const [flashRes, bundlesRes, dropsRes, seasonalRes, loyaltyRes, shippingRes, urgencyRes, socialRes] = await Promise.all([
        fetch(`${API_URL}/sales-features/flash-sale`),
        fetch(`${API_URL}/sales-features/bundles`),
        fetch(`${API_URL}/sales-features/price-drops`),
        fetch(`${API_URL}/sales-features/seasonal`),
        fetch(`${API_URL}/sales-features/loyalty`),
        fetch(`${API_URL}/sales-features/shipping-threshold`),
        fetch(`${API_URL}/sales-features/urgency-triggers`),
        fetch(`${API_URL}/sales-features/social-proof`)
      ]);

      const parseJSON = async (res) => {
        try {
          const text = await res.text();
          return text ? JSON.parse(text) : { success: false };
        } catch {
          return { success: false };
        }
      };

      const [flashData, bundlesData, dropsData, seasonalData, loyaltyData, shippingData, urgencyData, socialData] = await Promise.all([
        parseJSON(flashRes), parseJSON(bundlesRes), parseJSON(dropsRes), parseJSON(seasonalRes), 
        parseJSON(loyaltyRes), parseJSON(shippingRes), parseJSON(urgencyRes), parseJSON(socialRes)
      ]);

      if (flashData.success) setFlashSale(flashData.data);
      if (bundlesData.success) setBundles(bundlesData.data);
      if (dropsData.success) setPriceDrops(dropsData.data);
      if (seasonalData.success) setSeasonal(seasonalData.data);
      if (loyaltyData.success) setLoyalty(loyaltyData.data);
      if (shippingData.success) setShippingThreshold(shippingData.data);
      if (urgencyData.success) setUrgencyTriggers(urgencyData.data);
      if (socialData.success) setSocialProof(socialData.data);
    } catch (error) {
      console.error(error);
    }
  };

  const saveFlashSale = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/flash-sale`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(flashSale)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Flash sale updated!');
        fetchData();
      }
    } catch (error) {
      toast.error('Failed to update');
    }
    setLoading(false);
  };

  const addBundle = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/bundles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newBundle)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Bundle added!');
        setNewBundle({ name: '', products: [], discount: 0, savings: 0, enabled: true });
        fetchData();
      }
    } catch (error) {
      toast.error('Failed to add bundle');
    }
    setLoading(false);
  };

  const addPriceDrop = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/price-drops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newPriceDrop)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Price drop added!');
        setNewPriceDrop({ productId: '', oldPrice: 0, newPrice: 0, endDate: 7, enabled: true });
        fetchData();
      }
    } catch (error) {
      toast.error('Failed to add price drop');
    }
    setLoading(false);
  };

  const addSeasonal = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/seasonal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newSeasonal)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Seasonal offer added!');
        setNewSeasonal({ title: '', description: '', discount: 0, endDate: Date.now() + 7*24*60*60*1000, enabled: true });
        fetchData();
      }
    } catch (error) {
      toast.error('Failed to add offer');
    }
    setLoading(false);
  };

  const saveLoyalty = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/loyalty`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(loyalty)
      });
      const data = await res.json();
      if (data.success) toast.success('Loyalty settings updated!');
    } catch (error) {
      toast.error('Failed to update');
    }
    setLoading(false);
  };

  const saveShippingThreshold = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/shipping-threshold`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(shippingThreshold)
      });
      const data = await res.json();
      if (data.success) toast.success('Shipping threshold updated!');
    } catch (error) {
      toast.error('Failed to update');
    }
    setLoading(false);
  };

  const saveUrgencyTriggers = async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/sales-features/urgency-triggers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(urgencyTriggers)
      });
      const data = await res.json();
      if (data.success) toast.success('Urgency triggers updated!');
    } catch (error) {
      toast.error('Failed to update');
    }
    setLoading(false);
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold"><i className="fas fa-chart-line text-warning me-2"></i>Sales Features Control</h2>
      </div>

      {/* Social Proof Stats */}
      {socialProof && (
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm bg-primary text-white">
              <div className="card-body">
                <h3 className="fw-bold">{socialProof.totalCustomers?.toLocaleString()}+</h3>
                <p className="mb-0">Total Customers</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm bg-success text-white">
              <div className="card-body">
                <h3 className="fw-bold">{socialProof.avgRating}★</h3>
                <p className="mb-0">Average Rating</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm bg-warning text-dark">
              <div className="card-body">
                <h3 className="fw-bold">{socialProof.weeklyOrders}+</h3>
                <p className="mb-0">Orders This Week</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm bg-info text-white">
              <div className="card-body">
                <h3 className="fw-bold">{socialProof.totalReviews}+</h3>
                <p className="mb-0">Total Reviews</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'flashSale' ? 'active' : ''}`} onClick={() => setActiveTab('flashSale')}>
            <i className="fas fa-bolt me-2"></i>Flash Sale
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'bundles' ? 'active' : ''}`} onClick={() => setActiveTab('bundles')}>
            <i className="fas fa-box-open me-2"></i>Bundles
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'priceDrops' ? 'active' : ''}`} onClick={() => setActiveTab('priceDrops')}>
            <i className="fas fa-arrow-down me-2"></i>Price Drops
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'seasonal' ? 'active' : ''}`} onClick={() => setActiveTab('seasonal')}>
            <i className="fas fa-gift me-2"></i>Seasonal
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'loyalty' ? 'active' : ''}`} onClick={() => setActiveTab('loyalty')}>
            <i className="fas fa-award me-2"></i>Loyalty
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'shipping' ? 'active' : ''}`} onClick={() => setActiveTab('shipping')}>
            <i className="fas fa-shipping-fast me-2"></i>Shipping
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'urgency' ? 'active' : ''}`} onClick={() => setActiveTab('urgency')}>
            <i className="fas fa-exclamation-triangle me-2"></i>Urgency
          </button>
        </li>
      </ul>

      {/* Flash Sale Tab */}
      {activeTab === 'flashSale' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Flash Sale Configuration</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Title</label>
                <input type="text" className="form-control" value={flashSale.title} onChange={(e) => setFlashSale({...flashSale, title: e.target.value})} placeholder="FLASH SALE" />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Discount %</label>
                <input type="number" className="form-control" value={flashSale.discount} onChange={(e) => setFlashSale({...flashSale, discount: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Duration (hours)</label>
                <input type="number" className="form-control" value={flashSale.endTime} onChange={(e) => setFlashSale({...flashSale, endTime: parseInt(e.target.value)})} />
              </div>
              <div className="col-12">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" checked={flashSale.enabled} onChange={(e) => setFlashSale({...flashSale, enabled: e.target.checked})} />
                  <label className="form-check-label fw-bold">Enable Flash Sale</label>
                </div>
              </div>
              <div className="col-12">
                <button className="btn btn-warning fw-bold" onClick={saveFlashSale} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Flash Sale'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bundles Tab */}
      {activeTab === 'bundles' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Bundle Deals</h5>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <input type="text" className="form-control" placeholder="Bundle Name" value={newBundle.name} onChange={(e) => setNewBundle({...newBundle, name: e.target.value})} />
              </div>
              <div className="col-md-2">
                <input type="number" className="form-control" placeholder="Discount %" value={newBundle.discount} onChange={(e) => setNewBundle({...newBundle, discount: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-2">
                <input type="number" className="form-control" placeholder="Savings ₹" value={newBundle.savings} onChange={(e) => setNewBundle({...newBundle, savings: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-2">
                <button className="btn btn-success w-100" onClick={addBundle} disabled={loading}>Add Bundle</button>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Discount</th>
                    <th>Savings</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bundles.map(bundle => (
                    <tr key={bundle.id}>
                      <td>{bundle.name}</td>
                      <td>{bundle.discount}%</td>
                      <td>₹{bundle.savings}</td>
                      <td><span className={`badge ${bundle.enabled ? 'bg-success' : 'bg-secondary'}`}>{bundle.enabled ? 'Active' : 'Inactive'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Price Drops Tab */}
      {activeTab === 'priceDrops' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Price Drop Alerts</h5>
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <input type="text" className="form-control" placeholder="Product ID" value={newPriceDrop.productId} onChange={(e) => setNewPriceDrop({...newPriceDrop, productId: e.target.value})} />
              </div>
              <div className="col-md-2">
                <input type="number" className="form-control" placeholder="Old Price" value={newPriceDrop.oldPrice} onChange={(e) => setNewPriceDrop({...newPriceDrop, oldPrice: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-2">
                <input type="number" className="form-control" placeholder="New Price" value={newPriceDrop.newPrice} onChange={(e) => setNewPriceDrop({...newPriceDrop, newPrice: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-2">
                <input type="number" className="form-control" placeholder="Days" value={newPriceDrop.endDate} onChange={(e) => setNewPriceDrop({...newPriceDrop, endDate: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-2">
                <button className="btn btn-success w-100" onClick={addPriceDrop} disabled={loading}>Add Drop</button>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Old Price</th>
                    <th>New Price</th>
                    <th>Savings</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {priceDrops.map(drop => (
                    <tr key={drop.id}>
                      <td>{drop.productId}</td>
                      <td>₹{drop.oldPrice}</td>
                      <td>₹{drop.newPrice}</td>
                      <td className="text-success fw-bold">₹{drop.savings}</td>
                      <td><span className={`badge ${drop.enabled ? 'bg-success' : 'bg-secondary'}`}>{drop.enabled ? 'Active' : 'Inactive'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Seasonal Tab */}
      {activeTab === 'seasonal' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Seasonal Offers</h5>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <input type="text" className="form-control" placeholder="Title" value={newSeasonal.title} onChange={(e) => setNewSeasonal({...newSeasonal, title: e.target.value})} />
              </div>
              <div className="col-md-4">
                <input type="text" className="form-control" placeholder="Description" value={newSeasonal.description} onChange={(e) => setNewSeasonal({...newSeasonal, description: e.target.value})} />
              </div>
              <div className="col-md-2">
                <input type="number" className="form-control" placeholder="Discount %" value={newSeasonal.discount} onChange={(e) => setNewSeasonal({...newSeasonal, discount: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-2">
                <button className="btn btn-success w-100" onClick={addSeasonal} disabled={loading}>Add Offer</button>
              </div>
            </div>
            <div className="row g-3">
              {seasonal.map(offer => (
                <div key={offer.id} className="col-md-6">
                  <div className="card border-0 shadow-sm">
                    <div className="card-body">
                      <h6 className="fw-bold">{offer.title}</h6>
                      <p className="text-muted mb-2">{offer.description}</p>
                      <div className="d-flex justify-content-between">
                        <span className="badge bg-warning">{offer.discount}% OFF</span>
                        <span className={`badge ${offer.enabled ? 'bg-success' : 'bg-secondary'}`}>{offer.enabled ? 'Active' : 'Inactive'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loyalty Tab */}
      {activeTab === 'loyalty' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Loyalty Program</h5>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label fw-bold">Points Per Rupee</label>
                <input type="number" className="form-control" value={loyalty.pointsPerRupee} onChange={(e) => setLoyalty({...loyalty, pointsPerRupee: parseFloat(e.target.value)})} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Rupees Per Point</label>
                <input type="number" step="0.1" className="form-control" value={loyalty.rupeesPerPoint} onChange={(e) => setLoyalty({...loyalty, rupeesPerPoint: parseFloat(e.target.value)})} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">&nbsp;</label>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" checked={loyalty.enabled} onChange={(e) => setLoyalty({...loyalty, enabled: e.target.checked})} />
                  <label className="form-check-label fw-bold">Enable Loyalty</label>
                </div>
              </div>
              <div className="col-12">
                <button className="btn btn-warning fw-bold" onClick={saveLoyalty} disabled={loading}>Save Loyalty Settings</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Tab */}
      {activeTab === 'shipping' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Free Shipping Threshold</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Minimum Order Amount (₹)</label>
                <input type="number" className="form-control" value={shippingThreshold.amount} onChange={(e) => setShippingThreshold({...shippingThreshold, amount: parseInt(e.target.value)})} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">&nbsp;</label>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" checked={shippingThreshold.enabled} onChange={(e) => setShippingThreshold({...shippingThreshold, enabled: e.target.checked})} />
                  <label className="form-check-label fw-bold">Enable Free Shipping</label>
                </div>
              </div>
              <div className="col-12">
                <button className="btn btn-warning fw-bold" onClick={saveShippingThreshold} disabled={loading}>Save Shipping Settings</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Urgency Tab */}
      {activeTab === 'urgency' && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-4">Urgency Triggers</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="form-check form-switch mb-3">
                  <input className="form-check-input" type="checkbox" checked={urgencyTriggers.showViewers} onChange={(e) => setUrgencyTriggers({...urgencyTriggers, showViewers: e.target.checked})} />
                  <label className="form-check-label fw-bold">Show Live Viewers Count</label>
                </div>
                <div className="form-check form-switch mb-3">
                  <input className="form-check-input" type="checkbox" checked={urgencyTriggers.showSoldCount} onChange={(e) => setUrgencyTriggers({...urgencyTriggers, showSoldCount: e.target.checked})} />
                  <label className="form-check-label fw-bold">Show Sold Count</label>
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-check form-switch mb-3">
                  <input className="form-check-input" type="checkbox" checked={urgencyTriggers.showLowStock} onChange={(e) => setUrgencyTriggers({...urgencyTriggers, showLowStock: e.target.checked})} />
                  <label className="form-check-label fw-bold">Show Low Stock Alerts</label>
                </div>
                <div className="form-check form-switch mb-3">
                  <input className="form-check-input" type="checkbox" checked={urgencyTriggers.showTimer} onChange={(e) => setUrgencyTriggers({...urgencyTriggers, showTimer: e.target.checked})} />
                  <label className="form-check-label fw-bold">Show Countdown Timers</label>
                </div>
              </div>
              <div className="col-12">
                <button className="btn btn-warning fw-bold" onClick={saveUrgencyTriggers} disabled={loading}>Save Urgency Settings</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesFeaturesControl;
