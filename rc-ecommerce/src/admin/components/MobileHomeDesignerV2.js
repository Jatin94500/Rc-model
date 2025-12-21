import React, { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, set } from 'firebase/database';
import toast from '../../utils/toast';

const MobileHomeDesignerV2 = () => {
  const [config, setConfig] = useState({
    announcement: { enabled: true, text: 'Free Shipping on Orders Above ₹999', bgColor: '#ffc107', textColor: '#000' },
    heroBanner: { enabled: true, image: '', link: '/products' },
    categoriesSection: { enabled: true },
    sections: []
  });
  const [loading, setLoading] = useState(true);

  const sectionTypes = [
    { value: 'trending', label: 'Trending Products', icon: 'fa-fire' },
    { value: 'deals', label: 'Best Deals', icon: 'fa-tags' },
    { value: 'flashSale', label: 'Flash Sale', icon: 'fa-bolt' },
    { value: 'newArrivals', label: 'New Arrivals', icon: 'fa-sparkles' },
    { value: 'topRated', label: 'Top Rated', icon: 'fa-star' },
    { value: 'bestSellers', label: 'Best Sellers', icon: 'fa-trophy' },
    { value: 'personalized', label: 'For You', icon: 'fa-user-circle' },
    { value: 'category', label: 'Category Products', icon: 'fa-th' }
  ];

  useEffect(() => {
    const db = getDatabase();
    onValue(ref(db, 'mobileHomepage'), (snapshot) => {
      const data = snapshot.val();
      if (data) setConfig(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    try {
      const db = getDatabase();
      await set(ref(db, 'mobileHomepage'), config);
      toast.success('Mobile homepage updated!');
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const addSection = () => {
    setConfig({
      ...config,
      sections: [
        ...(config.sections || []),
        {
          id: Date.now(),
          enabled: true,
          type: 'trending',
          title: 'Trending Products',
          icon: 'fas fa-fire',
          iconColor: '#ff6b6b',
          layout: 'horizontal',
          limit: 10,
          order: (config.sections || []).length,
          viewAllLink: '/products'
        }
      ]
    });
  };

  const updateSection = (index, field, value) => {
    const updated = [...(config.sections || [])];
    updated[index] = { ...updated[index], [field]: value };
    setConfig({ ...config, sections: updated });
  };

  const deleteSection = (index) => {
    setConfig({
      ...config,
      sections: (config.sections || []).filter((_, i) => i !== index)
    });
  };

  const moveSection = (index, direction) => {
    const updated = [...(config.sections || [])];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= updated.length) return;
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    updated.forEach((s, i) => s.order = i);
    setConfig({ ...config, sections: updated });
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0"><i className="fas fa-mobile-alt me-2"></i>Mobile Homepage Designer</h4>
        <button className="btn btn-warning" onClick={handleSave}>
          <i className="fas fa-save me-2"></i>Save Changes
        </button>
      </div>

      {/* Announcement Bar */}
      <div className="card mb-3">
        <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
          <div className="form-check form-switch mb-0">
            <input 
              className="form-check-input" 
              type="checkbox" 
              checked={config.announcement?.enabled}
              onChange={(e) => setConfig({...config, announcement: {...config.announcement, enabled: e.target.checked}})}
            />
            <label className="form-check-label fw-bold">Announcement Bar</label>
          </div>
          <small className="text-muted">Shows on both mobile & desktop</small>
        </div>
        {config.announcement?.enabled && (
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Text</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={config.announcement.text}
                  onChange={(e) => setConfig({...config, announcement: {...config.announcement, text: e.target.value}})}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Background Color</label>
                <input 
                  type="color" 
                  className="form-control form-control-color" 
                  value={config.announcement.bgColor}
                  onChange={(e) => setConfig({...config, announcement: {...config.announcement, bgColor: e.target.value}})}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Text Color</label>
                <input 
                  type="color" 
                  className="form-control form-control-color" 
                  value={config.announcement.textColor}
                  onChange={(e) => setConfig({...config, announcement: {...config.announcement, textColor: e.target.value}})}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hero Banner */}
      <div className="card mb-3">
        <div className="card-header bg-dark text-white">
          <div className="form-check form-switch">
            <input 
              className="form-check-input" 
              type="checkbox" 
              checked={config.heroBanner?.enabled}
              onChange={(e) => setConfig({...config, heroBanner: {...config.heroBanner, enabled: e.target.checked}})}
            />
            <label className="form-check-label fw-bold">Hero Banner</label>
          </div>
        </div>
        {config.heroBanner?.enabled && (
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label">Image URL</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={config.heroBanner.image}
                  onChange={(e) => setConfig({...config, heroBanner: {...config.heroBanner, image: e.target.value}})}
                  placeholder="https://example.com/banner.jpg"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Link</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={config.heroBanner.link}
                  onChange={(e) => setConfig({...config, heroBanner: {...config.heroBanner, link: e.target.value}})}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Categories Section */}
      <div className="card mb-3">
        <div className="card-header bg-dark text-white">
          <div className="form-check form-switch">
            <input 
              className="form-check-input" 
              type="checkbox" 
              checked={config.categoriesSection?.enabled}
              onChange={(e) => setConfig({...config, categoriesSection: {enabled: e.target.checked}})}
            />
            <label className="form-check-label fw-bold">Categories Section</label>
          </div>
        </div>
      </div>

      {/* Dynamic Sections */}
      <div className="card mb-3">
        <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
          <span className="fw-bold">Product Sections</span>
          <button className="btn btn-sm btn-warning" onClick={addSection}>
            <i className="fas fa-plus me-2"></i>Add Section
          </button>
        </div>
        <div className="card-body">
          {!config.sections || config.sections.length === 0 ? (
            <p className="text-muted text-center py-4">No sections added. Click "Add Section" to create one.</p>
          ) : (
            config.sections.map((section, index) => (
              <div key={section.id} className="card mb-3 border">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <div className="form-check form-switch">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      checked={section.enabled}
                      onChange={(e) => updateSection(index, 'enabled', e.target.checked)}
                    />
                    <label className="form-check-label fw-bold">Section {index + 1}</label>
                  </div>
                  <div className="btn-group btn-group-sm">
                    <button className="btn btn-outline-secondary" onClick={() => moveSection(index, 'up')} disabled={index === 0}>
                      <i className="fas fa-arrow-up"></i>
                    </button>
                    <button className="btn btn-outline-secondary" onClick={() => moveSection(index, 'down')} disabled={index === config.sections.length - 1}>
                      <i className="fas fa-arrow-down"></i>
                    </button>
                    <button className="btn btn-outline-danger" onClick={() => deleteSection(index)}>
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
                <div className="card-body">
                  <div className="row g-3">
                    <div className="col-md-3">
                      <label className="form-label">Section Type</label>
                      <select 
                        className="form-select" 
                        value={section.type}
                        onChange={(e) => updateSection(index, 'type', e.target.value)}
                      >
                        {sectionTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Title</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={section.title}
                        onChange={(e) => updateSection(index, 'title', e.target.value)}
                      />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Icon</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={section.icon}
                        onChange={(e) => updateSection(index, 'icon', e.target.value)}
                        placeholder="fas fa-fire"
                      />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Icon Color</label>
                      <input 
                        type="color" 
                        className="form-control form-control-color" 
                        value={section.iconColor || '#ffc107'}
                        onChange={(e) => updateSection(index, 'iconColor', e.target.value)}
                      />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Layout</label>
                      <select 
                        className="form-select" 
                        value={section.layout}
                        onChange={(e) => updateSection(index, 'layout', e.target.value)}
                      >
                        <option value="horizontal">Horizontal Scroll</option>
                        <option value="grid">Grid (2 columns)</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Products Limit</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={section.limit}
                        onChange={(e) => updateSection(index, 'limit', parseInt(e.target.value))}
                        min="4"
                        max="20"
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">View All Link</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={section.viewAllLink}
                        onChange={(e) => updateSection(index, 'viewAllLink', e.target.value)}
                        placeholder="/products"
                      />
                    </div>
                    {section.type === 'category' && (
                      <div className="col-md-4">
                        <label className="form-label">Category Slug</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={section.categorySlug || ''}
                          onChange={(e) => updateSection(index, 'categorySlug', e.target.value)}
                          placeholder="drones"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="text-end">
        <button className="btn btn-warning btn-lg" onClick={handleSave}>
          <i className="fas fa-save me-2"></i>Save All Changes
        </button>
      </div>
    </div>
  );
};

export default MobileHomeDesignerV2;
