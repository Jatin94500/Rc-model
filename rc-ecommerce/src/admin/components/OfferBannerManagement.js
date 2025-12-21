import React, { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, set, remove } from 'firebase/database';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import AlertModal from '../../user/components/AlertModal';

const OfferBannerManagement = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });
  const [sectionCount, setSectionCount] = useState(0);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    link: '/offers',
    image: null,
    position: 'top',
    enabled: true
  });

  useEffect(() => {
    const db = getDatabase();
    const bannersRef = ref(db, 'homepage/offerBanners');
    const sectionsRef = ref(db, 'mobileHomepage/sections');
    
    onValue(bannersRef, (snapshot) => {
      const data = snapshot.val() || {};
      setBanners(Object.keys(data).map(id => ({ id, ...data[id] })));
      setLoading(false);
    });

    onValue(sectionsRef, (snapshot) => {
      const sections = snapshot.val() || [];
      setSectionCount(sections.length);
    });
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setAlert({ show: true, type: 'error', message: 'Image must be less than 2MB' });
        return;
      }
      setFormData({ ...formData, image: file });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.image) {
      setAlert({ show: true, type: 'error', message: 'Please select an image' });
      return;
    }

    setUploading(true);
    try {
      const storage = getStorage();
      const imageRef = storageRef(storage, `offer-banners/${Date.now()}_${formData.image.name}`);
      await uploadBytes(imageRef, formData.image);
      const imageUrl = await getDownloadURL(imageRef);

      const db = getDatabase();
      const bannerId = `banner_${Date.now()}`;
      await set(ref(db, `homepage/offerBanners/${bannerId}`), {
        title: formData.title,
        description: formData.description,
        link: formData.link,
        imageUrl,
        position: formData.position,
        enabled: formData.enabled,
        createdAt: Date.now()
      });

      setAlert({ show: true, type: 'success', message: 'Banner added successfully!' });
      setFormData({ title: '', description: '', link: '/offers', image: null, position: 'top', enabled: true });
      document.getElementById('imageInput').value = '';
    } catch (error) {
      console.error('Error adding banner:', error);
      setAlert({ show: true, type: 'error', message: 'Failed to add banner' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (bannerId) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      const db = getDatabase();
      await remove(ref(db, `homepage/offerBanners/${bannerId}`));
      setAlert({ show: true, type: 'success', message: 'Banner deleted!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to delete banner' });
    }
  };

  const toggleEnabled = async (bannerId, currentStatus) => {
    try {
      const db = getDatabase();
      await set(ref(db, `homepage/offerBanners/${bannerId}/enabled`), !currentStatus);
      setAlert({ show: true, type: 'success', message: 'Banner status updated!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to update status' });
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">Offer Banner Management</h2>

      {/* Add Banner Form */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Add New Banner</h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Title *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Mega Sale - Up to 50% OFF"
                  required 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Link *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  placeholder="/offers or /products?category=motors"
                  required 
                />
              </div>
              <div className="col-md-8">
                <label className="form-label fw-bold">Description</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Limited time offer on selected items"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Position *</label>
                <select 
                  className="form-control" 
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  required
                >
                  <option value="top">Top (Before Categories)</option>
                  <option value="after-categories">After Categories</option>
                  {Array.from({ length: sectionCount }, (_, i) => (
                    <option key={i} value={`after-section-${i}`}>After Section {i + 1}</option>
                  ))}
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label fw-bold">Banner Image * (600x250px recommended, max 2MB)</label>
                <input 
                  id="imageInput"
                  type="file" 
                  className="form-control" 
                  accept="image/*"
                  onChange={handleImageChange}
                  required 
                />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-warning fw-bold" disabled={uploading}>
                  {uploading ? <><i className="fas fa-spinner fa-spin me-2"></i>Uploading...</> : <><i className="fas fa-plus me-2"></i>Add Banner</>}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Banners List */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Current Banners ({banners.length})</h5>
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-warning"></div>
            </div>
          ) : banners.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <i className="fas fa-image fs-1 mb-3 d-block"></i>
              <p>No banners added yet</p>
            </div>
          ) : (
            <div className="row g-3">
              {banners.map((banner) => (
                <div key={banner.id} className="col-md-6">
                  <div className="card border">
                    <img 
                      src={banner.imageUrl} 
                      alt={banner.title} 
                      className="card-img-top" 
                      style={{height: '200px', objectFit: 'cover'}} 
                    />
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1">{banner.title}</h6>
                          <small className="text-muted d-block">{banner.description}</small>
                          <small className="text-muted d-block">
                            <i className="fas fa-link me-1"></i>{banner.link}
                          </small>
                          <small className="text-muted d-block">
                            <i className="fas fa-map-marker-alt me-1"></i>{banner.position}
                          </small>
                        </div>
                        <div className="form-check form-switch">
                          <input 
                            className="form-check-input" 
                            type="checkbox" 
                            checked={banner.enabled !== false}
                            onChange={() => toggleEnabled(banner.id, banner.enabled !== false)}
                          />
                        </div>
                      </div>
                      <button 
                        className="btn btn-sm btn-danger w-100"
                        onClick={() => handleDelete(banner.id)}
                      >
                        <i className="fas fa-trash me-1"></i>Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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

export default OfferBannerManagement;
