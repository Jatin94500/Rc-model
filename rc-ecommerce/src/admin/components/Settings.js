import React, { useState } from 'react';

// Mock translation function - replace with actual i18n implementation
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
                    <input type="text" className="form-control" defaultValue="Wings Hobbies" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('storeEmail')}</label>
                    <input type="email" className="form-control" defaultValue="info@winghobbies.com" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('storePhone')}</label>
                    <input type="tel" className="form-control" defaultValue="+1 234 567 8900" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('currency')}</label>
                    <select className="form-select">
                      <option>USD ($)</option>
                      <option>EUR (€)</option>
                      <option>GBP (£)</option>
                      <option>INR (₹)</option>
                    </select>
                  </div>
                  <button className="btn btn-warning">{t('saveChanges')}</button>
                </div>
              )}

              {activeTab === 'payment' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('paymentSettings')}</h5>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="paypal" defaultChecked />
                    <label className="form-check-label" htmlFor="paypal">
                      {t('enablePayPal')}
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="stripe" defaultChecked />
                    <label className="form-check-label" htmlFor="stripe">
                      {t('enableStripe')}
                    </label>
                  </div>
                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" id="cod" />
                    <label className="form-check-label" htmlFor="cod">
                      {t('enableCOD')}
                    </label>
                  </div>
                  <button className="btn btn-warning">{t('saveChanges')}</button>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('shippingSettings')}</h5>
                  <div className="mb-3">
                    <label className="form-label">{t('freeShippingThreshold')}</label>
                    <input type="number" className="form-control" defaultValue="99" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('standardShippingCost')}</label>
                    <input type="number" className="form-control" defaultValue="10" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('expressShippingCost')}</label>
                    <input type="number" className="form-control" defaultValue="25" />
                  </div>
                  <button className="btn btn-warning">{t('saveChanges')}</button>
                </div>
              )}

              {activeTab === 'email' && (
                <div>
                  <h5 className="fw-bold mb-4">{t('emailSettings')}</h5>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpHost')}</label>
                    <input type="text" className="form-control" placeholder="smtp.gmail.com" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpPort')}</label>
                    <input type="number" className="form-control" defaultValue="587" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpUsername')}</label>
                    <input type="text" className="form-control" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">{t('smtpPassword')}</label>
                    <input type="password" className="form-control" />
                  </div>
                  <button className="btn btn-warning">{t('saveChanges')}</button>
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
    </div>
  );
};

export default Settings;