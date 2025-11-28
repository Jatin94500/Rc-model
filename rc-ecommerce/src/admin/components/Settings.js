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
    paypal: false,
    stripe: false,
    razorpay: true,
    cod: true,
    freeShippingThreshold: 999,
    standardShippingCost: 40,
    expressShippingCost: 80,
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
      if (response.data?.success) {
        setSettings({ ...settings, ...response.data.data });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await settingsAPI.update(settings, token);
      if (response.data?.success) {
        setAlert({ show: true, type: 'success', message: 'Settings saved successfully!' });
        setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
      }
    } catch (error) {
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
                    <label className="form-label">{t('storeName')}</label>
                    <input type="text" className="form-control" value={settings.storeName} onChange={(e) => handleChange('storeName', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('storeEmail')}</label>
                    <input type="email" className="form-control" value={settings.storeEmail} onChange={(e) => handleChange('storeEmail', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('storePhone')}</label>
                    <input type="tel" className="form-control" value={settings.storePhone} onChange={(e) => handleChange('storePhone', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('currency')}</label>
                    <select className="form-select" value={settings.currency} onChange={(e) => handleChange('currency', e.target.value)}>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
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
                    <input className="form-check-input" type="checkbox" id="razorpay" checked={settings.razorpay} onChange={(e) => handleChange('razorpay', e.target.checked)} />
                    <label className="form-check-label" htmlFor="razorpay">
                      Enable Razorpay
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="paypal" checked={settings.paypal} onChange={(e) => handleChange('paypal', e.target.checked)} />
                    <label className="form-check-label" htmlFor="paypal">
                      {t('enablePayPal')}
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="stripe" checked={settings.stripe} onChange={(e) => handleChange('stripe', e.target.checked)} />
                    <label className="form-check-label" htmlFor="stripe">
                      {t('enableStripe')}
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="cod" checked={settings.cod} onChange={(e) => handleChange('cod', e.target.checked)} />
                    <label className="form-check-label" htmlFor="cod">
                      {t('enableCOD')}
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
                    <label className="form-label">{t('freeShippingThreshold')}</label>
                    <input type="number" className="form-control" value={settings.freeShippingThreshold} onChange={(e) => handleChange('freeShippingThreshold', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('standardShippingCost')}</label>
                    <input type="number" className="form-control" value={settings.standardShippingCost} onChange={(e) => handleChange('standardShippingCost', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('expressShippingCost')}</label>
                    <input type="number" className="form-control" value={settings.expressShippingCost} onChange={(e) => handleChange('expressShippingCost', e.target.value)} />
                  </div>
                  <button className="btn btn-warning" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : t('saveChanges')}
                  </button>
                </div>
              )}

              {activeTab === 'email' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('emailSettings')}</h5>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpHost')}</label>
                    <input type="text" className="form-control" placeholder="smtp.gmail.com" value={settings.smtpHost} onChange={(e) => handleChange('smtpHost', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpPort')}</label>
                    <input type="number" className="form-control" value={settings.smtpPort} onChange={(e) => handleChange('smtpPort', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpUsername')}</label>
                    <input type="text" className="form-control" value={settings.smtpUsername} onChange={(e) => handleChange('smtpUsername', e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpPassword')}</label>
                    <input type="password" className="form-control" value={settings.smtpPassword} onChange={(e) => handleChange('smtpPassword', e.target.value)} />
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
                    This will clear all locally stored data including login sessions, cart items, and preferences.
                  </div>
                  <button 
                    className="btn btn-danger"
                    onClick={() => {
                      if (window.confirm('Are you sure? This will log you out and clear all local data.')) {
                        localStorage.clear();
                        sessionStorage.clear();
                        alert('Cache cleared successfully!');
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
