import React, { useState, useEffect } from 'react';
import { productAPI, categoryAPI, bannerAPI } from '../../utils/api';
import AlertModal from '../../user/components/AlertModal';

const HomePageDesigner = () => {
  const [config, setConfig] = useState({
    seo: {
      title: 'Wing Hobbies - Premium RC Models & Drones',
      description: 'Shop premium RC planes, drones, cars and helicopters. Best prices, fast shipping.',
      keywords: 'RC planes, drones, RC cars, helicopters, hobby models'
    },
    hero: {
      enabled: true,
      type: 'slider', // slider, video, static
      slides: [
        { title: 'Wing Hobbies', subtitle: 'Premium RC Models', image: '', cta: 'Shop Now', link: '/products' }
      ],
      autoplay: true,
      interval: 5000
    },
    sections: [
      { id: 'featured', enabled: true, title: 'Featured Products', type: 'products', count: 8, layout: 'grid' },
      { id: 'categories', enabled: true, title: 'Shop by Category', type: 'categories', layout: 'cards' },
      { id: 'deals', enabled: true, title: 'Hot Deals', type: 'products', filter: 'discount', count: 4 },
      { id: 'newArrivals', enabled: true, title: 'New Arrivals', type: 'products', filter: 'new', count: 8 },
      { id: 'testimonials', enabled: true, title: 'Customer Reviews', type: 'testimonials' },
      { id: 'newsletter', enabled: true, title: 'Subscribe to Newsletter', type: 'newsletter' }
    ],
    theme: {
      primaryColor: '#ffc107',
      secondaryColor: '#000000',
      accentColor: '#e11419',
      fontFamily: 'Arial, sans-serif'
    },
    features: {
      freeShipping: { enabled: true, text: 'Free Shipping Over ₹500', icon: 'fa-shipping-fast' },
      support: { enabled: true, text: '24/7 Customer Support', icon: 'fa-headset' },
      returns: { enabled: true, text: '7 Days Easy Returns', icon: 'fa-undo' },
      secure: { enabled: true, text: 'Secure Payments', icon: 'fa-lock' }
    },
    announcement: {
      enabled: true,
      text: '🎉 MEGA SALE! Up to 50% OFF on Selected Items',
      bgColor: '#ffc107',
      textColor: '#000'
    }
  });

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [activeTab, setActiveTab] = useState('hero');
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    loadData();
    loadConfig();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productAPI.getAll({}),
        categoryAPI.getAll()
      ]);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadConfig = async () => {
    try {
      const { getDatabase, ref, onValue } = await import('firebase/database');
      const db = getDatabase();
      const configRef = ref(db, 'homepage');
      onValue(configRef, (snapshot) => {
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
      setAlert({ show: true, type: 'success', message: 'Homepage configuration saved successfully!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to save: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const publishChanges = async () => {
    setLoading(true);
    try {
      await saveConfig();
      setAlert({ show: true, type: 'success', message: 'Changes published to live website!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to publish: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const addSlide = () => {
    setConfig({
      ...config,
      hero: {
        ...config.hero,
        slides: [...config.hero.slides, { title: '', subtitle: '', image: '', cta: 'Shop Now', link: '/products' }]
      }
    });
  };

  const updateSlide = (index, field, value) => {
    const newSlides = [...config.hero.slides];
    newSlides[index][field] = value;
    setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
  };

  const removeSlide = (index) => {
    const newSlides = config.hero.slides.filter((_, i) => i !== index);
    setConfig({ ...config, hero: { ...config.hero, slides: newSlides } });
  };

  const toggleSection = (sectionId) => {
    const newSections = config.sections.map(s =>
      s.id === sectionId ? { ...s, enabled: !s.enabled } : s
    );
    setConfig({ ...config, sections: newSections });
  };

  const moveSection = (index, direction) => {
    const newSections = [...config.sections];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < newSections.length) {
      [newSections[index], newSections[newIndex]] = [newSections[newIndex], newSections[index]];
      setConfig({ ...config, sections: newSections });
    }
  };

  const tabs = [
    { id: 'seo', label: 'SEO Settings', icon: 'fa-search' },
    { id: 'hero', label: 'Hero Section', icon: 'fa-image' },
    { id: 'sections', label: 'Page Sections', icon: 'fa-th-large' },
    { id: 'features', label: 'Features Bar', icon: 'fa-star' },
    { id: 'theme', label: 'Theme Colors', icon: 'fa-palette' },
    { id: 'announcement', label: 'Announcement', icon: 'fa-bullhorn' }
  ];

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Homepage Designer</h2>
          <p className="text-muted mb-0">Design and customize your website homepage</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={() => setPreviewMode(!previewMode)}>
            <i className={`fas fa-${previewMode ? 'edit' : 'eye'} me-2`}></i>
            {previewMode ? 'Edit Mode' : 'Preview'}
          </button>
          <button className="btn btn-warning" onClick={saveConfig} disabled={loading}>
            <i className="fas fa-save me-2"></i>Save Draft
          </button>
          <button className="btn btn-success" onClick={publishChanges} disabled={loading}>
            <i className="fas fa-rocket me-2"></i>Publish Live
          </button>
        </div>
      </div>

      <div className="row">
        {/* Sidebar */}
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

          {/* Quick Stats */}
          <div className="card shadow-sm mt-3">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Quick Stats</h6>
              <div className="d-flex justify-content-between mb-2">
                <small>Total Products:</small>
                <span className="badge bg-primary">{products.length}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <small>Categories:</small>
                <span className="badge bg-info">{categories.length}</span>
              </div>
              <div className="d-flex justify-content-between">
                <small>Active Sections:</small>
                <span className="badge bg-success">{config.sections.filter(s => s.enabled).length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9">
          <div className="card shadow-sm">
            <div className="card-body">
              {/* SEO Settings */}
              {activeTab === 'seo' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-search me-2 text-warning"></i>SEO Settings</h4>
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle me-2"></i>
                    Optimize your homepage for search engines
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Page Title</label>
                    <input
                      type="text"
                      className="form-control"
                      value={config.seo.title}
                      onChange={(e) => setConfig({ ...config, seo: { ...config.seo, title: e.target.value } })}
                      maxLength="60"
                    />
                    <small className="text-muted">{config.seo.title.length}/60 characters</small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Meta Description</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={config.seo.description}
                      onChange={(e) => setConfig({ ...config, seo: { ...config.seo, description: e.target.value } })}
                      maxLength="160"
                    />
                    <small className="text-muted">{config.seo.description.length}/160 characters</small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Keywords (comma separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={config.seo.keywords}
                      onChange={(e) => setConfig({ ...config, seo: { ...config.seo, keywords: e.target.value } })}
                    />
                  </div>
                </div>
              )}

              {/* Hero Section */}
              {activeTab === 'hero' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-image me-2 text-warning"></i>Hero Section</h4>
                  <div className="form-check form-switch mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={config.hero.enabled}
                      onChange={(e) => setConfig({ ...config, hero: { ...config.hero, enabled: e.target.checked } })}
                    />
                    <label className="form-check-label fw-bold">Enable Hero Section</label>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label fw-bold">Hero Type</label>
                    <select
                      className="form-select"
                      value={config.hero.type}
                      onChange={(e) => setConfig({ ...config, hero: { ...config.hero, type: e.target.value } })}
                    >
                      <option value="slider">Image Slider</option>
                      <option value="video">Video Background</option>
                      <option value="static">Static Image</option>
                    </select>
                  </div>

                  {config.hero.type === 'slider' && (
                    <>
                      <div className="form-check form-switch mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={config.hero.autoplay}
                          onChange={(e) => setConfig({ ...config, hero: { ...config.hero, autoplay: e.target.checked } })}
                        />
                        <label className="form-check-label">Auto-play Slides</label>
                      </div>
                      {config.hero.autoplay && (
                        <div className="mb-3">
                          <label className="form-label">Slide Interval (ms)</label>
                          <input
                            type="number"
                            className="form-control"
                            value={config.hero.interval}
                            onChange={(e) => setConfig({ ...config, hero: { ...config.hero, interval: parseInt(e.target.value) } })}
                            min="2000"
                            step="1000"
                          />
                        </div>
                      )}
                    </>
                  )}

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0">Slides</h5>
                    <button className="btn btn-sm btn-warning" onClick={addSlide}>
                      <i className="fas fa-plus me-1"></i>Add Slide
                    </button>
                  </div>

                  {config.hero.slides.map((slide, index) => (
                    <div key={index} className="card mb-3">
                      <div className="card-header d-flex justify-content-between align-items-center">
                        <span className="fw-bold">Slide {index + 1}</span>
                        <button className="btn btn-sm btn-danger" onClick={() => removeSlide(index)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                      <div className="card-body">
                        <div className="row g-2">
                          <div className="col-md-6">
                            <label className="form-label">Title</label>
                            <input
                              type="text"
                              className="form-control"
                              value={slide.title}
                              onChange={(e) => updateSlide(index, 'title', e.target.value)}
                            />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Subtitle</label>
                            <input
                              type="text"
                              className="form-control"
                              value={slide.subtitle}
                              onChange={(e) => updateSlide(index, 'subtitle', e.target.value)}
                            />
                          </div>
                          <div className="col-md-12">
                            <label className="form-label">Image URL</label>
                            <input
                              type="text"
                              className="form-control"
                              value={slide.image}
                              onChange={(e) => updateSlide(index, 'image', e.target.value)}
                              placeholder="https://example.com/image.jpg"
                            />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Button Text</label>
                            <input
                              type="text"
                              className="form-control"
                              value={slide.cta}
                              onChange={(e) => updateSlide(index, 'cta', e.target.value)}
                            />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label">Button Link</label>
                            <input
                              type="text"
                              className="form-control"
                              value={slide.link}
                              onChange={(e) => updateSlide(index, 'link', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Page Sections */}
              {activeTab === 'sections' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-th-large me-2 text-warning"></i>Page Sections</h4>
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle me-2"></i>
                    Drag sections to reorder. Toggle to enable/disable.
                  </div>
                  {config.sections.map((section, index) => (
                    <div key={section.id} className="card mb-3">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center gap-3">
                            <div className="btn-group-vertical">
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => moveSection(index, 'up')}
                                disabled={index === 0}
                              >
                                <i className="fas fa-chevron-up"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => moveSection(index, 'down')}
                                disabled={index === config.sections.length - 1}
                              >
                                <i className="fas fa-chevron-down"></i>
                              </button>
                            </div>
                            <div>
                              <h6 className="mb-0">{section.title}</h6>
                              <small className="text-muted">Type: {section.type}</small>
                            </div>
                          </div>
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={section.enabled}
                              onChange={() => toggleSection(section.id)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Features Bar */}
              {activeTab === 'features' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-star me-2 text-warning"></i>Features Bar</h4>
                  <div className="row g-3">
                    {Object.entries(config.features).map(([key, feature]) => (
                      <div key={key} className="col-md-6">
                        <div className="card">
                          <div className="card-body">
                            <div className="form-check form-switch mb-2">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={feature.enabled}
                                onChange={(e) => setConfig({
                                  ...config,
                                  features: { ...config.features, [key]: { ...feature, enabled: e.target.checked } }
                                })}
                              />
                              <label className="form-check-label fw-bold">{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                            </div>
                            <input
                              type="text"
                              className="form-control mb-2"
                              value={feature.text}
                              onChange={(e) => setConfig({
                                ...config,
                                features: { ...config.features, [key]: { ...feature, text: e.target.value } }
                              })}
                              placeholder="Feature text"
                            />
                            <input
                              type="text"
                              className="form-control"
                              value={feature.icon}
                              onChange={(e) => setConfig({
                                ...config,
                                features: { ...config.features, [key]: { ...feature, icon: e.target.value } }
                              })}
                              placeholder="FontAwesome icon class"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Theme Colors */}
              {activeTab === 'theme' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-palette me-2 text-warning"></i>Theme Colors</h4>
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label fw-bold">Primary Color</label>
                      <input
                        type="color"
                        className="form-control form-control-color w-100"
                        value={config.theme.primaryColor}
                        onChange={(e) => setConfig({ ...config, theme: { ...config.theme, primaryColor: e.target.value } })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">Secondary Color</label>
                      <input
                        type="color"
                        className="form-control form-control-color w-100"
                        value={config.theme.secondaryColor}
                        onChange={(e) => setConfig({ ...config, theme: { ...config.theme, secondaryColor: e.target.value } })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">Accent Color</label>
                      <input
                        type="color"
                        className="form-control form-control-color w-100"
                        value={config.theme.accentColor}
                        onChange={(e) => setConfig({ ...config, theme: { ...config.theme, accentColor: e.target.value } })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Announcement Bar */}
              {activeTab === 'announcement' && (
                <div>
                  <h4 className="mb-4"><i className="fas fa-bullhorn me-2 text-warning"></i>Announcement Bar</h4>
                  <div className="form-check form-switch mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={config.announcement.enabled}
                      onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, enabled: e.target.checked } })}
                    />
                    <label className="form-check-label fw-bold">Show Announcement Bar</label>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Announcement Text</label>
                    <input
                      type="text"
                      className="form-control"
                      value={config.announcement.text}
                      onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, text: e.target.value } })}
                    />
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Background Color</label>
                      <input
                        type="color"
                        className="form-control form-control-color w-100"
                        value={config.announcement.bgColor}
                        onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, bgColor: e.target.value } })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Text Color</label>
                      <input
                        type="color"
                        className="form-control form-control-color w-100"
                        value={config.announcement.textColor}
                        onChange={(e) => setConfig({ ...config, announcement: { ...config.announcement, textColor: e.target.value } })}
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <h6>Preview:</h6>
                    <div
                      className="p-3 text-center fw-bold"
                      style={{
                        backgroundColor: config.announcement.bgColor,
                        color: config.announcement.textColor
                      }}
                    >
                      {config.announcement.text}
                    </div>
                  </div>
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
