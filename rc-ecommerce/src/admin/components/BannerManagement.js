import React, { useState, useEffect } from 'react';
import { bannerAPI } from '../../utils/api';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../utils/firebase';
import AlertModal from '../../user/components/AlertModal';

const BannerManagement = () => {
  const [banners, setBanners] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });
  const [formData, setFormData] = useState({
    title: '', subtitle: '', description: '', image: '', link: '', 
    buttonText: '', backgroundColor: '#ffc107', textColor: '#000000', 
    position: 'hero', order: 0, enabled: 'true'
  });
  const { token } = localStorage.getItem('token');

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await bannerAPI.getAll();
      setBanners(response.data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
      setAlert({ show: true, type: 'error', message: 'Failed to fetch banners' });
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileName = `banners/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, fileName);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setFormData(prev => ({ ...prev, image: url }));
      setAlert({ show: true, type: 'success', message: 'Image uploaded!' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.title?.trim() || !formData.image) {
      setAlert({ show: true, type: 'error', message: 'Title and image are required' });
      return;
    }

    setSaving(true);
    try {
      const payload = { ...formData, enabled: formData.enabled === 'true', order: parseInt(formData.order) };
      if (editBanner) {
        await bannerAPI.update(editBanner.id || editBanner._id, payload, token);
        setAlert({ show: true, type: 'success', message: 'Banner updated!' });
      } else {
        await bannerAPI.create(payload, token);
        setAlert({ show: true, type: 'success', message: 'Banner created!' });
      }
      setShowModal(false);
      setEditBanner(null);
      setFormData({ title: '', subtitle: '', description: '', image: '', link: '', buttonText: '', backgroundColor: '#ffc107', textColor: '#000000', position: 'hero', order: 0, enabled: 'true' });
      fetchBanners();
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to save banner' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (banner) => {
    setEditBanner(banner);
    setFormData({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      description: banner.description || '',
      image: banner.image || '',
      link: banner.link || '',
      buttonText: banner.buttonText || '',
      backgroundColor: banner.backgroundColor || '#ffc107',
      textColor: banner.textColor || '#000000',
      position: banner.position || 'hero',
      order: banner.order || 0,
      enabled: banner.enabled ? 'true' : 'false'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this banner?')) {
      try {
        await bannerAPI.delete(id, token);
        setAlert({ show: true, type: 'success', message: 'Banner deleted!' });
        fetchBanners();
      } catch (error) {
        setAlert({ show: true, type: 'error', message: 'Failed to delete banner' });
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Banner Management</h2>
        <button className="btn btn-warning" onClick={() => { setEditBanner(null); setFormData({ title: '', subtitle: '', description: '', image: '', link: '', buttonText: '', backgroundColor: '#ffc107', textColor: '#000000', position: 'hero', order: 0, enabled: 'true' }); setShowModal(true); }}>
          <i className="fas fa-plus me-2"></i>Add Banner
        </button>
      </div>

      <div className="row g-4">
        {loading ? (
          <div className="col-12 text-center py-5"><div className="spinner-border text-warning"></div></div>
        ) : banners.length === 0 ? (
          <div className="col-12 text-center py-5 text-muted">No banners yet</div>
        ) : banners.map((banner) => (
          <div key={banner.id || banner._id} className="col-md-6">
            <div className="card shadow-sm">
              <div className="position-relative" style={{ height: '200px', background: banner.backgroundColor }}>
                <img src={banner.image} alt={banner.title} className="w-100 h-100" style={{ objectFit: 'cover' }} />
              </div>
              <div className="card-body">
                <h5 className="card-title">{banner.title}</h5>
                <p className="text-muted small mb-2">{banner.description}</p>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-outline-primary flex-grow-1" onClick={() => handleEdit(banner)}>
                    <i className="fas fa-edit me-1"></i>Edit
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(banner.id || banner._id)}>
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editBanner ? 'Edit' : 'Add'} Banner</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Title</label>
                    <input type="text" className="form-control" name="title" value={formData.title} onChange={handleFormChange} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Subtitle</label>
                    <input type="text" className="form-control" name="subtitle" value={formData.subtitle} onChange={handleFormChange} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Description</label>
                    <textarea className="form-control" name="description" value={formData.description} onChange={handleFormChange} rows="2"></textarea>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Banner Image</label>
                    <input type="file" className="form-control" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                    {uploading && <div className="text-info mt-2"><span className="spinner-border spinner-border-sm me-2"></span>Uploading...</div>}
                    {formData.image && <img src={formData.image} alt="Preview" className="img-fluid mt-2 rounded" style={{ maxHeight: '150px' }} />}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Link URL</label>
                    <input type="url" className="form-control" name="link" value={formData.link} onChange={handleFormChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Button Text</label>
                    <input type="text" className="form-control" name="buttonText" value={formData.buttonText} onChange={handleFormChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Background Color</label>
                    <input type="color" className="form-control" name="backgroundColor" value={formData.backgroundColor} onChange={handleFormChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Text Color</label>
                    <input type="color" className="form-control" name="textColor" value={formData.textColor} onChange={handleFormChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Position</label>
                    <select className="form-select" name="position" value={formData.position} onChange={handleFormChange}>
                      <option value="hero">Hero</option>
                      <option value="middle">Middle</option>
                      <option value="bottom">Bottom</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Display Order</label>
                    <input type="number" className="form-control" name="order" value={formData.order} onChange={handleFormChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Status</label>
                    <select className="form-select" name="enabled" value={formData.enabled} onChange={handleFormChange}>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={uploading || saving}>Cancel</button>
                <button className="btn btn-warning" onClick={handleSave} disabled={uploading || saving || !formData.image}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
      <AlertModal show={alert.show} type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, show: false })} />
    </div>
  );
};

export default BannerManagement;
