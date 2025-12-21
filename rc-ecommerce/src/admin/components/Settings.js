import React, { useState, useEffect } from 'react';
import { settingsAPI } from '../../utils/api';

const t = (key) => {
  const translations = {
    settings: 'Settings',
    general: 'General',
    payment: 'Payment',
    shipping: 'Shipping',
    email: 'Email',
    clearCache: 'Clear Cache',
    generalSettings: 'General Settings',
    storeName: 'Store Name',
    storeEmail: 'Store Email',
    storePhone: 'Store Phone',
    currency: 'Currency',
    saveChanges: 'Save Changes',
    paymentSettings: 'Payment Settings',
    enablePayPal: 'Enable PayPal',
    enableStripe: 'Enable Stripe',
    enableCOD: 'Enable Cash on Delivery',
    shippingSettings: 'Shipping Settings',
    freeShippingThreshold: 'Free Shipping Threshold',
    standardShippingCost: 'Standard Shipping Cost',
    expressShippingCost: 'Express Shipping Cost',
    emailSettings: 'Email Settings',
    smtpHost: 'SMTP Host',
    smtpPort: 'SMTP Port',
    smtpUsername: 'SMTP Username',
    smtpPassword: 'SMTP Password',
    clearCacheStorage: 'Clear Cache & Storage',
    clearAllLocalStorage: 'Clear All Local Storage'
  };
  return translations[key];
};

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    storeName: 'Wing Hobbies',
    storeEmail: 'info@winghobbies.com',
    storePhone: '+91 1234567890',
    currency: 'INR',
    taxRate: 0,
    paypal: false,
    stripe: false,
    razorpay: true,
    cod: true,
    freeShippingThreshold: 999,
    standardShippingCost: 99,
    expressShippingCost: 150,
    returnDays: 7,
    minOrderAmount: 0,
    maxOrderAmount: 100000,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: ''
  });
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await settingsAPI.get(token);
      console.log('Settings response:', response);
      if (response.data?.success && response.data.data) {
        setSettings({ ...settings, ...response.data.data });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (field, value) => {
    console.log('Changing field:', field, 'to:', value);
    setSettings({ ...settings, [field]: value });
  };

  const handleSave = async () => {
    setLoading(true);
    console.log('Saving settings:', settings);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await settingsAPI.update(settings, token);
      console.log('Save response:', response);
      if (response.data?.success) {
        setAlert({ show: true, type: 'success', message: 'Settings saved successfully!' });
        setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
      }
    } catch (error) {
      console.error('Save error:', error);
      setAlert({ show: true, type: 'error', message: 'Failed to save settings' });
      setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">{t('settings')}</h2>

      <div className="row">
        <div className="col-md-3">
          <div className="list-group">
            <button 
              className={`list-group-item list-group-item-action ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              <i className="fas fa-cog me-2"></i>
              {t('general')}
            </button>
            <button 
              className={`list-group-item list-group-item-action ${activeTab === 'payment' ? 'active' : ''}`}
              onClick={() => setActiveTab('payment')}
            >
              <i className="fas fa-credit-card me-2"></i>
              {t('payment')}
            </button>
            <button 
              className={`list-group-item list-group-item-action ${activeTab === 'shipping' ? 'active' : ''}`}
              onClick={() => setActiveTab('shipping')}
            >
              <i className="fas fa-shipping-fast me-2"></i>
              {t('shipping')}
            </button>
            <button 
              className={`list-group-item list-group-item-action ${activeTab === 'policies' ? 'active' : ''}`}
              onClick={() => setActiveTab('policies')}
            >
              <i className="fas fa-file-contract me-2"></i>
              Policies
            </button>
            <button 
              className={`list-group-item list-group-item-action ${activeTab === 'email' ? 'active' : ''}`}
              onClick={() => setActiveTab('email')}
            >
              <i className="fas fa-envelope me-2"></i>
              {t('email')}
            </button>
            <button 
              className={`list-group-item list-group-item-action ${activeTab === 'cache' ? 'active' : ''}`}
              onClick={() => setActiveTab('cache')}
            >
              <i className="fas fa-trash me-2"></i>
              {t('clearCache')}
            </button>
          </div>
        </div>

        <div className="col-md-9">
          <div className="card shadow-sm">
            <div className="card-body">
              {activeTab === 'general' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('generalSettings')}</h5>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('storeName')}</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={settings.storeName || ''} 
                      onChange={(e) => handleChange('storeName', e.target.value)} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('storeEmail')}</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      value={settings.storeEmail || ''} 
                      onChange={(e) => handleChange('storeEmail', e.target.value)} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('storePhone')}</label>
                    <input 
                      type="tel" 
                      className="form-control" 
                      value={settings.storePhone || ''} 
                      onChange={(e) => handleChange('storePhone', e.target.value)} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('currency')}</label>
                    <select 
                      className="form-select" 
                      value={settings.currency || 'INR'} 
                      onChange={(e) => handleChange('currency', e.target.value)}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Tax Rate (%)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.taxRate || 0} 
                      onChange={(e) => handleChange('taxRate', parseFloat(e.target.value))}
                      step="0.01"
                    />
                    <small className="text-muted">GST/Tax percentage</small>
                  </div>
                  <button className="btn btn-warning" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : t('saveChanges')}
                  </button>
                </div>
              )}

              {activeTab === 'payment' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('paymentSettings')}</h5>
                  <div className="form-check form-switch mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="razorpay" 
                      checked={settings.razorpay !== false} 
                      onChange={(e) => handleChange('razorpay', e.target.checked)} 
                    />
                    <label className="form-check-label fw-bold" htmlFor="razorpay">
                      Enable Razorpay (Online Payment)
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="cod" 
                      checked={settings.cod !== false} 
                      onChange={(e) => handleChange('cod', e.target.checked)} 
                    />
                    <label className="form-check-label fw-bold" htmlFor="cod">
                      {t('enableCOD')}
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="paypal" 
                      checked={settings.paypal === true} 
                      onChange={(e) => handleChange('paypal', e.target.checked)} 
                    />
                    <label className="form-check-label fw-bold" htmlFor="paypal">
                      {t('enablePayPal')} (Not configured)
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="stripe" 
                      checked={settings.stripe === true} 
                      onChange={(e) => handleChange('stripe', e.target.checked)} 
                    />
                    <label className="form-check-label fw-bold" htmlFor="stripe">
                      {t('enableStripe')} (Not configured)
                    </label>
                  </div>
                  <button className="btn btn-warning" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : t('saveChanges')}
                  </button>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('shippingSettings')}</h5>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Free Shipping Threshold (₹)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.freeShippingThreshold} 
                      onChange={(e) => handleChange('freeShippingThreshold', parseInt(e.target.value))}
                      placeholder="999"
                    />
                    <small className="text-muted">Orders above this amount get free shipping</small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Standard Shipping Cost (₹)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.standardShippingCost} 
                      onChange={(e) => handleChange('standardShippingCost', parseInt(e.target.value))}
                      placeholder="99"
                    />
                    <small className="text-muted">Shipping charge for orders below threshold</small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Express Shipping Cost (₹)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.expressShippingCost} 
                      onChange={(e) => handleChange('expressShippingCost', parseInt(e.target.value))}
                      placeholder="150"
                    />
                    <small className="text-muted">Optional express delivery charge</small>
                  </div>
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle me-2"></i>
                    <strong>Current Settings:</strong><br/>
                    Free shipping on orders ≥ ₹{settings.freeShippingThreshold}<br/>
                    Standard shipping: ₹{settings.standardShippingCost}
                  </div>
                  <button className="btn btn-warning" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : t('saveChanges')}
                  </button>
                </div>
              )}

              {activeTab === 'policies' && (
                <div>
                  <h5 className="fw-bold mb-4">Store Policies</h5>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Return Period (Days)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.returnDays || 7} 
                      onChange={(e) => handleChange('returnDays', parseInt(e.target.value))}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Min Order Amount (₹)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.minOrderAmount || 0} 
                      onChange={(e) => handleChange('minOrderAmount', parseInt(e.target.value))}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Max Order Amount (₹)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.maxOrderAmount || 100000} 
                      onChange={(e) => handleChange('maxOrderAmount', parseInt(e.target.value))}
                    />
                  </div>
                  <button className="btn btn-warning" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}

              {activeTab === 'email' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('emailSettings')}</h5>
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle me-2"></i>
                    Email notifications are currently handled by Firebase. SMTP settings are for future use.
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('smtpHost')}</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="smtp.gmail.com" 
                      value={settings.smtpHost || ''} 
                      onChange={(e) => handleChange('smtpHost', e.target.value)} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('smtpPort')}</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={settings.smtpPort || 587} 
                      onChange={(e) => handleChange('smtpPort', parseInt(e.target.value))} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('smtpUsername')}</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={settings.smtpUsername || ''} 
                      onChange={(e) => handleChange('smtpUsername', e.target.value)} 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">{t('smtpPassword')}</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      value={settings.smtpPassword || ''} 
                      onChange={(e) => handleChange('smtpPassword', e.target.value)} 
                    />
                  </div>
                  <button className="btn btn-warning" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : t('saveChanges')}
                  </button>
                </div>
              )}

              {activeTab === 'cache' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('clearCacheStorage')}</h5>
                  <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    <strong>Warning:</strong> This will clear all locally stored data including:
                    <ul className="mb-0 mt-2">
                      <li>Login sessions (you will be logged out)</li>
                      <li>Cart items</li>
                      <li>User preferences</li>
                      <li>Cached data</li>
                    </ul>
                  </div>
                  <div className="card mb-3">
                    <div className="card-body">
                      <h6 className="fw-bold">When to use:</h6>
                      <ul>
                        <li>App showing old/stale data</li>
                        <li>Login issues or authentication errors</li>
                        <li>Cart not updating properly</li>
                        <li>After major updates</li>
                      </ul>
                    </div>
                  </div>
                  <button 
                    className="btn btn-danger btn-lg"
                    onClick={() => {
                      if (window.confirm('Are you sure? This will log you out and clear all local data.')) {
                        localStorage.clear();
                        sessionStorage.clear();
                        if ('caches' in window) {
                          caches.keys().then(names => {
                            names.forEach(name => caches.delete(name));
                          });
                        }
                        alert('Cache cleared successfully! Redirecting to login...');
                        window.location.href = '/admin/login';
                      }
                    }}
                  >
                    <i className="fas fa-trash me-2"></i>
                    {t('clearAllLocalStorage')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {alert.show && (
        <div className={`alert alert-${alert.type} position-fixed top-0 end-0 m-3`} style={{zIndex: 9999}}>
          {alert.message}
        </div>
      )}
    </div>
  );
};

export default Settings;
