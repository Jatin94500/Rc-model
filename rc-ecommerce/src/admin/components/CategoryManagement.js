import React, { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, set, remove } from 'firebase/database';
import AlertModal from '../../user/components/AlertModal';

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });
  const [formData, setFormData] = useState({ name: '', icon: '', description: '', enabled: 'true' });

  useEffect(() => {
    const db = getDatabase();
    const categoriesRef = ref(db, 'categories');
    
    onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val() || {};
      setCategories(Object.keys(data).map(id => ({ id, ...data[id] })).sort((a, b) => (a.order || 0) - (b.order || 0)));
      setLoading(false);
    });
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.name?.trim()) {
      setAlert({ show: true, type: 'error', message: 'Category name is required' });
      return;
    }

    setSaving(true);
    try {
      const db = getDatabase();
      const categoryId = editCategory ? editCategory.id : `cat_${Date.now()}`;
      const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      
      await set(ref(db, `categories/${categoryId}`), {
        name: formData.name,
        slug,
        icon: formData.icon || 'fas fa-tag',
        description: formData.description || '',
        enabled: formData.enabled === 'true',
        order: editCategory?.order || categories.length,
        updatedAt: Date.now()
      });
      
      setAlert({ show: true, type: 'success', message: editCategory ? 'Category updated!' : 'Category created!' });
      setShowModal(false);
      setEditCategory(null);
      setFormData({ name: '', icon: '', description: '', enabled: 'true' });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to save category' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditCategory(category);
    setFormData({
      name: category.name || '',
      icon: category.icon || '',
      description: category.description || '',
      enabled: category.enabled ? 'true' : 'false'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this category?')) {
      try {
        const db = getDatabase();
        await remove(ref(db, `categories/${id}`));
        setAlert({ show: true, type: 'success', message: 'Category deleted!' });
      } catch (error) {
        setAlert({ show: true, type: 'error', message: 'Failed to delete category' });
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Category Management</h2>
        <button className="btn btn-warning" onClick={() => { setEditCategory(null); setFormData({ name: '', icon: '', description: '', enabled: 'true' }); setShowModal(true); }}>
          <i className="fas fa-plus me-2"></i>Add Category
        </button>
      </div>

      <div className="row g-3">
        {loading ? (
          <div className="col-12 text-center py-5"><div className="spinner-border text-warning"></div></div>
        ) : categories.length === 0 ? (
          <div className="col-12 text-center py-5 text-muted">No categories yet</div>
        ) : categories.map((category) => (
          <div key={category.id || category._id} className="col-md-3 col-6">
            <div className="card shadow-sm h-100">
              <div className="card-body text-center">
                <i className={`${category.icon || 'fas fa-tag'} fs-2 text-warning mb-2`}></i>
                <h6 className="mb-1">{category.name}</h6>
                <small className="text-muted d-block mb-2">{category.description}</small>
                <span className={`badge ${category.enabled ? 'bg-success' : 'bg-secondary'} mb-2`}>
                  {category.enabled ? 'Enabled' : 'Disabled'}
                </span>
                <div className="d-flex gap-2 justify-content-center">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(category)}>
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(category.id || category._id)}>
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
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editCategory ? 'Edit' : 'Add'} Category</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input type="text" className="form-control" name="name" value={formData.name} onChange={handleFormChange} placeholder="Drones" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Icon (FontAwesome)</label>
                  <input type="text" className="form-control" name="icon" value={formData.icon} onChange={handleFormChange} placeholder="fas fa-plane" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" name="description" value={formData.description} onChange={handleFormChange} rows="2"></textarea>
                </div>
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select className="form-select" name="enabled" value={formData.enabled} onChange={handleFormChange}>
                    <option value="true">Enabled</option>
                    <option value="false">Disabled</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
                <button className="btn btn-warning" onClick={handleSave} disabled={saving}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
      <AlertModal show={alert.show} type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, show: false })} />
    </div>
  );
};

export default CategoryManagement;
