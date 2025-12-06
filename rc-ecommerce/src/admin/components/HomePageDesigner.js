import React, { useState, useEffect } from 'react';
import AlertModal from '../../user/components/AlertModal';

const HomePageDesigner = () => {
  const [config, setConfig] = useState({
    hero: { enabled: true, badge: 'Premium Quality', secondaryBtn: 'View Deals', secondaryBtnLink: '/products', slides: [{ title: '', subtitle: '', cta: 'Shop Now', link: '/products', image: '' }] },
    announcement: { enabled: false, text: '', bgColor: '#ffc107', textColor: '#000' },
    categorySection: { title: 'Shop by Category', subtitle: 'Browse our complete range of RC parts and components' },
    saleBanner: { enabled: false, image: '', link: '/products' },
    sidebar: {
      banner: { enabled: false, image: '', link: '/products' },
      banner2: { enabled: false, image: '', link: '/products' },
      clearanceSale: { enabled: false, image: '', link: '/products' }
    },
    features: {
      freeShipping: { enabled: true, text: 'Free Shipping Over ₹500', icon: 'fa-shipping-fast' },
      support: { enabled: true, text: '24/7 Customer Support', icon: 'fa-headset' },
      returns: { enabled: true, text: '7 Days Easy Returns', icon: 'fa-undo' },
      secure: { enabled: true, text: 'Secure Payments', icon: 'fa-lock' }
    },
    ads: {
      zone1: { enabled: false, image: '', link: '' },
      zone2: { enabled: false, image: '', link: '' },
      zone3: { enabled: false, image: '', link: '' },
      zone4: { enabled: false, image: '', link: '' }
    },
    sections: [
      { id: 'categories', enabled: true, title: 'Categories' },
      { id: 'featured', enabled: true, title: 'Featured Products' },
      { id: 'newArrivals', enabled: true, title: 'New Arrivals' },
      { id: 'compatibility', enabled: true, title: 'Why Choose Us' },
      { id: 'newsletter', enabled: true, title: 'Newsletter' }
    ]
  });

  const [activeTab, setActiveTab] = useState('hero');
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const { getDatabase, ref, onValue } = await import('firebase/database');
      const db = getDatabase();
      onValue(ref(db, 'homepage'), (snapshot) => {
        if (snapshot.exists()) {
          setConfig({ ...config, ...snapshot.val() });
        }
      });
    } catch (error) {
      console.error('Error loading config:', error);
    }
  };

  const saveConfig = async () => {
    setLoading(true);
    try {
      const { getDatabase, ref, set } = await import('firebase/database');
      const db = getDatabase();
      await set(ref(db, 'homepage'), config);
      setAlert({ show: true, type: 'success', message: 'Homepage saved successfully!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to save: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'hero', label: 'Hero & Announcement', icon: 'fa-home' },
    { id: 'sidebar', label: 'Sidebar Banners', icon: 'fa-columns' },
    { id: 'features', label: 'Features & Ads', icon: 'fa-star' },
    { id: 'sections', label: 'Page Sections', icon: 'fa-th-large' }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Homepage Designer</h2>
          <p className="text-muted mb-0">Customize your homepage layout and content</p>
        </div>
        <button className="btn btn-warning fw-bold" onClick={saveConfig} disabled={loading}>
          <i className="fas fa-save me-2"></i>{loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="row">
        <div className="col-md-3">
          <div className="card shadow-sm">
            <div className="list-group list-group-flush">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  className={`list-group-item list-group-item-action ${activeTab === tab.id ? 'active bg-warning text-dark' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <i className={`fas ${tab.icon} me-2`}></i>{tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-9">
          <div className="card shadow-sm">
            <div className="card-body">
              {/* Hero & Announcement */}
              {activeTab === 'hero' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-home me-2 text-warning"></i>Hero & Announcement</h4>
                  
                  {/* Announcement Bar */}
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.announcement?.enabled || false}
                          onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, enabled: e.target.checked } })}
                        />
                        <label className="form-check-label fw-bold">Announcement Bar</label>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-12">
                          <input
                            type="text"
                            className="form-control"
                            value={config.announcement?.text || ''}
                            onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, text: e.target.value } })}
                            placeholder="🎉 MEGA SALE! Up to 50% OFF"
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small">Background</label>
                          <input
                            type="color"
                            className="form-control form-control-color w-100"
                            value={config.announcement?.bgColor || '#ffc107'}
                            onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, bgColor: e.target.value } })}
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small">Text Color</label>
                          <input
                            type="color"
                            className="form-control form-control-color w-100"
                            value={config.announcement?.textColor || '#000000'}
                            onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, textColor: e.target.value } })}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hero Section */}
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.hero?.enabled !== false}
                          onChange={(e) => setConfig({ ...config, hero: { ...config.hero, enabled: e.target.checked } })}
                        />
                        <label className="form-check-label fw-bold">Hero Section</label>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-4">
                          <label className="form-label">Badge Text</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.badge || ''}
                            onChange={(e) => setConfig({ ...config, hero: { ...config.hero, badge: e.target.value } })}
                            placeholder="Premium Quality"
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Secondary Button</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.secondaryBtn || ''}
                            onChange={(e) => setConfig({ ...config, hero: { ...config.hero, secondaryBtn: e.target.value } })}
                            placeholder="View Deals"
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Secondary Button Link</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.secondaryBtnLink || ''}
                            onChange={(e) => setConfig({ ...config, hero: { ...config.hero, secondaryBtnLink: e.target.value } })}
                            placeholder="/products"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Title</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.slides?.[0]?.title || ''}
                            onChange={(e) => {
                              const newSlides = [...(config.hero?.slides || [{}])];
                              newSlides[0] = { ...newSlides[0], title: e.target.value };
                              setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
                            }}
                            placeholder="Premium RC Parts & Components"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Button Text</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.slides?.[0]?.cta || ''}
                            onChange={(e) => {
                              const newSlides = [...(config.hero?.slides || [{}])];
                              newSlides[0] = { ...newSlides[0], cta: e.target.value };
                              setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
                            }}
                            placeholder="Shop Now"
                          />
                        </div>
                        <div className="col-12">
                          <label className="form-label">Subtitle</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.slides?.[0]?.subtitle || ''}
                            onChange={(e) => {
                              const newSlides = [...(config.hero?.slides || [{}])];
                              newSlides[0] = { ...newSlides[0], subtitle: e.target.value };
                              setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
                            }}
                            placeholder="High-performance motors, batteries, ESCs..."
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Button Link</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.slides?.[0]?.link || ''}
                            onChange={(e) => {
                              const newSlides = [...(config.hero?.slides || [{}])];
                              newSlides[0] = { ...newSlides[0], link: e.target.value };
                              setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
                            }}
                            placeholder="/products"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Image URL</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.hero?.slides?.[0]?.image || ''}
                            onChange={(e) => {
                              const newSlides = [...(config.hero?.slides || [{}])];
                              newSlides[0] = { ...newSlides[0], image: e.target.value };
                              setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
                            }}
                            placeholder="/assets/designer.png"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Category Section */}
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <h6 className="mb-0 fw-bold">Category Section Text</h6>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Title</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.categorySection?.title || ''}
                            onChange={(e) => setConfig({ ...config, categorySection: { ...config.categorySection, title: e.target.value } })}
                            placeholder="Shop by Category"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Subtitle</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.categorySection?.subtitle || ''}
                            onChange={(e) => setConfig({ ...config, categorySection: { ...config.categorySection, subtitle: e.target.value } })}
                            placeholder="Browse our complete range of RC parts and components"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sale Banner */}
                  <div className="card">
                    <div className="card-header bg-light">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.saleBanner?.enabled || false}
                          onChange={(e) => setConfig({ ...config, saleBanner: { ...config.saleBanner, enabled: e.target.checked } })}
                        />
                        <label className="form-check-label fw-bold">Sale Banner (Between Categories & Products)</label>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Image URL</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.saleBanner?.image || ''}
                            onChange={(e) => setConfig({ ...config, saleBanner: { ...config.saleBanner, image: e.target.value } })}
                            placeholder="https://example.com/sale-banner.jpg"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Click Link</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.saleBanner?.link || ''}
                            onChange={(e) => setConfig({ ...config, saleBanner: { ...config.saleBanner, link: e.target.value } })}
                            placeholder="/products"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sidebar Banners */}
              {activeTab === 'sidebar' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-columns me-2 text-warning"></i>Sidebar Banners</h4>
                  
                  {/* Banner 1 */}
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.sidebar?.banner?.enabled || false}
                          onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, banner: { ...config.sidebar?.banner, enabled: e.target.checked } } })}
                        />
                        <label className="form-check-label fw-bold">Sidebar Banner 1</label>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Image URL</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.sidebar?.banner?.image || ''}
                            onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, banner: { ...config.sidebar?.banner, image: e.target.value } } })}
                            placeholder="https://example.com/banner.jpg"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Click Link</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.sidebar?.banner?.link || ''}
                            onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, banner: { ...config.sidebar?.banner, link: e.target.value } } })}
                            placeholder="/products"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Banner 2 */}
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.sidebar?.banner2?.enabled || false}
                          onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, banner2: { ...config.sidebar?.banner2, enabled: e.target.checked } } })}
                        />
                        <label className="form-check-label fw-bold">Sidebar Banner 2</label>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Image URL</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.sidebar?.banner2?.image || ''}
                            onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, banner2: { ...config.sidebar?.banner2, image: e.target.value } } })}
                            placeholder="https://example.com/banner2.jpg"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Click Link</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.sidebar?.banner2?.link || ''}
                            onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, banner2: { ...config.sidebar?.banner2, link: e.target.value } } })}
                            placeholder="/products"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Clearance Sale Banner */}
                  <div className="card">
                    <div className="card-header bg-light">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.sidebar?.clearanceSale?.enabled || false}
                          onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, clearanceSale: { ...config.sidebar?.clearanceSale, enabled: e.target.checked } } })}
                        />
                        <label className="form-check-label fw-bold">Clearance Sale Banner</label>
                      </div>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Image URL</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.sidebar?.clearanceSale?.image || ''}
                            onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, clearanceSale: { ...config.sidebar?.clearanceSale, image: e.target.value } } })}
                            placeholder="https://example.com/clearance-sale.jpg"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Click Link</label>
                          <input
                            type="text"
                            className="form-control"
                            value={config.sidebar?.clearanceSale?.link || ''}
                            onChange={(e) => setConfig({ ...config, sidebar: { ...config.sidebar, clearanceSale: { ...config.sidebar?.clearanceSale, link: e.target.value } } })}
                            placeholder="/products?sort=clearance"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Features & Ads */}
              {activeTab === 'features' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-star me-2 text-warning"></i>Features & Advertisements</h4>
                  
                  {/* Features Bar */}
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <h6 className="mb-0 fw-bold">Features Bar (4 Trust Badges)</h6>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        {Object.keys(config.features || {}).map((key) => (
                          <div key={key} className="col-md-6">
                            <div className="border rounded p-3">
                              <div className="form-check form-switch mb-2">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  checked={config.features?.[key]?.enabled || false}
                                  onChange={(e) => setConfig({
                                    ...config,
                                    features: { ...config.features, [key]: { ...config.features?.[key], enabled: e.target.checked } }
                                  })}
                                />
                                <label className="form-check-label fw-bold small">
                                  {key === 'freeShipping' ? 'Free Shipping' : key === 'support' ? 'Support' : key === 'returns' ? 'Returns' : 'Secure'}
                                </label>
                              </div>
                              <input
                                type="text"
                                className="form-control form-control-sm mb-2"
                                value={config.features?.[key]?.text || ''}
                                onChange={(e) => setConfig({
                                  ...config,
                                  features: { ...config.features, [key]: { ...config.features?.[key], text: e.target.value } }
                                })}
                                placeholder="Feature text"
                              />
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={config.features?.[key]?.icon || ''}
                                onChange={(e) => setConfig({
                                  ...config,
                                  features: { ...config.features, [key]: { ...config.features?.[key], icon: e.target.value } }
                                })}
                                placeholder="fa-icon-name"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Ad Zones */}
                  <div className="card">
                    <div className="card-header bg-light">
                      <h6 className="mb-0 fw-bold">Advertisement Zones</h6>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        {['zone1', 'zone2', 'zone3', 'zone4'].map((zone, idx) => (
                          <div key={zone} className="col-md-6">
                            <div className="border rounded p-3">
                              <div className="form-check form-switch mb-2">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  checked={config.ads?.[zone]?.enabled || false}
                                  onChange={(e) => setConfig({
                                    ...config,
                                    ads: { ...config.ads, [zone]: { ...config.ads?.[zone], enabled: e.target.checked } }
                                  })}
                                />
                                <label className="form-check-label fw-bold small">
                                  Zone {idx + 1} {idx === 0 ? '(Top)' : idx === 1 || idx === 2 ? '(Mid)' : '(Bottom)'}
                                </label>
                              </div>
                              <input
                                type="text"
                                className="form-control form-control-sm mb-2"
                                value={config.ads?.[zone]?.image || ''}
                                onChange={(e) => setConfig({
                                  ...config,
                                  ads: { ...config.ads, [zone]: { ...config.ads?.[zone], image: e.target.value } }
                                })}
                                placeholder="Image URL"
                              />
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={config.ads?.[zone]?.link || ''}
                                onChange={(e) => setConfig({
                                  ...config,
                                  ads: { ...config.ads, [zone]: { ...config.ads?.[zone], link: e.target.value } }
                                })}
                                placeholder="Click link"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Page Sections */}
              {activeTab === 'sections' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-th-large me-2 text-warning"></i>Page Sections</h4>
                  <p className="text-muted mb-4">Enable or disable homepage sections</p>
                  {config.sections?.map((section) => (
                    <div key={section.id} className="card mb-3">
                      <div className="card-body">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={section.enabled}
                            onChange={() => {
                              const newSections = config.sections.map(s =>
                                s.id === section.id ? { ...s, enabled: !s.enabled } : s
                              );
                              setConfig({ ...config, sections: newSections });
                            }}
                          />
                          <label className="form-check-label fw-bold">{section.title}</label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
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

export default HomePageDesigner;
