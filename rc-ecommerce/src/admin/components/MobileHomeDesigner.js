import React, { useState, useEffect } from 'react';
import { getDatabase, ref, set, onValue } from 'firebase/database';
import AlertModal from '../../user/components/AlertModal';

const MobileHomeDesigner = () => {
  const [config, setConfig] = useState({
    quickActions: { enabled: true },
    promoBanners: { enabled: true, banner1: '', banner2: '' },
    categoryStyle: 'gradient'
  });
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const db = getDatabase();
    onValue(ref(db, 'mobileHomepage'), (snapshot) => {
      if (snapshot.exists()) {
        setConfig({ ...config, ...snapshot.val() });
      }
    });
  }, []);

  const saveConfig = async () => {
    setLoading(true);
    try {
      const db = getDatabase();
      await set(ref(db, 'mobileHomepage'), config);
      setAlert({ show: true, type: 'success', message: 'Mobile homepage saved!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to save' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Mobile Homepage Designer</h2>
        <button className="btn btn-warning fw-bold" onClick={saveConfig} disabled={loading}>
          <i className="fas fa-save me-2"></i>{loading ? 'Saving...' : 'Save'}
        </button>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-light">
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={config.quickActions?.enabled || false}
              onChange={(e) => setConfig({ ...config, quickActions: { ...config.quickActions, enabled: e.target.checked } })}
            />
            <label className="form-check-label fw-bold">Quick Actions Bar</label>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-light">
          <h6 className="mb-0 fw-bold">Promotional Banners</h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Banner 1 URL</label>
              <input
                type="text"
                className="form-control"
                value={config.promoBanners?.banner1 || ''}
                onChange={(e) => setConfig({ ...config, promoBanners: { ...config.promoBanners, banner1: e.target.value } })}
                placeholder="https://example.com/banner1.jpg"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Banner 2 URL</label>
              <input
                type="text"
                className="form-control"
                value={config.promoBanners?.banner2 || ''}
                onChange={(e) => setConfig({ ...config, promoBanners: { ...config.promoBanners, banner2: e.target.value } })}
                placeholder="https://example.com/banner2.jpg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-light">
          <h6 className="mb-0 fw-bold">Category Style</h6>
        </div>
        <div className="card-body">
          <select
            className="form-select"
            value={config.categoryStyle || 'gradient'}
            onChange={(e) => setConfig({ ...config, categoryStyle: e.target.value })}
          >
            <option value="gradient">Gradient Icons</option>
            <option value="solid">Solid Colors</option>
            <option value="outline">Outline Style</option>
          </select>
        </div>
      </div>

      <AlertModal
        show={alert.show}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, show: false })}
      />
    </div>
  );
};

export default MobileHomeDesigner;
