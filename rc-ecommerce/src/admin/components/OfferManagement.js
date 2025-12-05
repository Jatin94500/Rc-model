import React, { useState, useEffect } from 'react';
import { getDatabase, ref, push, set, update, remove, onValue } from 'firebase/database';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import toast from '../../utils/toast';

const OfferManagement = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    couponCode: '',
    position: 'cart',
    priority: 1,
    active: true,
    expiryDate: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const db = getDatabase();
    const offersRef = ref(db, 'offers');
    
    const unsubscribe = onValue(offersRef, (snapshot) => {
      const data = snapshot.val() || {};
      const offersList = Object.keys(data).map(id => ({ id, ...data[id] }));
      setOffers(offersList.sort((a, b) => (a.priority || 999) - (b.priority || 999)));
    });

    return () => unsubscribe();
  }, []);

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return null;

    setUploading(true);
    try {
      const storage = getStorage();
      const fileName = `offers/${Date.now()}_${imageFile.name}`;
      const imageRef = storageRef(storage, fileName);
      
      await uploadBytes(imageRef, imageFile);
      const url = await getDownloadURL(imageRef);
      
      toast.success('Image uploaded successfully!');
      return url;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = editingOffer?.image;
      
      if (imageFile) {
        imageUrl = await uploadImage();
        if (!imageUrl) {
          setLoading(false);
          return;
        }
      }

      const db = getDatabase();
      const offerData = {
        ...formData,
        image: imageUrl,
        priority: Number(formData.priority),
        expiryDate: formData.expiryDate ? new Date(formData.expiryDate).getTime() : null,
        updatedAt: Date.now()
      };

      if (editingOffer) {
        await update(ref(db, `offers/${editingOffer.id}`), offerData);
        toast.success('Offer updated successfully!');
      } else {
        const newOfferRef = push(ref(db, 'offers'));
        await set(newOfferRef, { ...offerData, createdAt: Date.now() });
        toast.success('Offer created successfully!');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving offer:', error);
      toast.error('Failed to save offer');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (offer) => {
    setEditingOffer(offer);
    setFormData({
      title: offer.title || '',
      couponCode: offer.couponCode || '',
      position: offer.position || 'cart',
      priority: offer.priority || 1,
      active: offer.active !== false,
      expiryDate: offer.expiryDate ? new Date(offer.expiryDate).toISOString().split('T')[0] : ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer?')) return;

    try {
      const db = getDatabase();
      await remove(ref(db, `offers/${id}`));
      toast.success('Offer deleted successfully!');
    } catch (error) {
      console.error('Error deleting offer:', error);
      toast.error('Failed to delete offer');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      couponCode: '',
      position: 'cart',
      priority: 1,
      active: true,
      expiryDate: ''
    });
    setImageFile(null);
    setEditingOffer(null);
    setShowForm(false);
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Offer Management</h2>
        <button className="btn btn-warning" onClick={() => setShowForm(!showForm)}>
          <i className="fas fa-plus me-2"></i>
          {showForm ? 'Cancel' : 'Add New Offer'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-3">{editingOffer ? 'Edit Offer' : 'Create New Offer'}</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Coupon Code (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.couponCode}
                    onChange={(e) => setFormData({ ...formData, couponCode: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Position</label>
                  <select
                    className="form-select"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    required
                  >
                    <option value="cart">Cart Page</option>
                    <option value="checkout">Checkout Page</option>
                    <option value="home">Home Page</option>
                  </select>
                  <small className="text-muted">
                    {formData.position === 'cart' && 'Desktop: 400x200px, Mobile: 350x175px'}
                    {formData.position === 'checkout' && 'Desktop: 350x175px, Mobile: 320x160px'}
                    {formData.position === 'home' && 'Desktop: 1200x400px, Mobile: 360x180px'}
                  </small>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Priority</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    min="1"
                    required
                  />
                  <small className="text-muted">Lower number = higher priority</small>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label fw-bold">Offer Image</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageChange}
                    required={!editingOffer}
                  />
                  {editingOffer && editingOffer.image && (
                    <small className="text-muted">Current image will be kept if no new image is selected</small>
                  )}
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-bold">Status</label>
                  <div className="form-check form-switch mt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    />
                    <label className="form-check-label">
                      {formData.active ? 'Active' : 'Inactive'}
                    </label>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <button type="submit" className="btn btn-warning me-2" disabled={loading || uploading}>
                  {loading || uploading ? (
                    <><i className="fas fa-spinner fa-spin me-2"></i>Saving...</>
                  ) : (
                    <><i className="fas fa-save me-2"></i>Save Offer</>
                  )}
                </button>
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="fw-bold mb-3">All Offers ({offers.length})</h5>
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Position</th>
                  <th>Coupon</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Expiry</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {offers.map((offer) => (
                  <tr key={offer.id}>
                    <td>
                      <img src={offer.image} alt={offer.title} style={{width: '100px', height: '50px', objectFit: 'cover'}} className="rounded" />
                    </td>
                    <td>{offer.title}</td>
                    <td>
                      <span className="badge bg-secondary">{offer.position}</span>
                    </td>
                    <td>{offer.couponCode || '-'}</td>
                    <td>{offer.priority}</td>
                    <td>
                      <span className={`badge ${offer.active ? 'bg-success' : 'bg-danger'}`}>
                        {offer.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      {offer.expiryDate ? new Date(offer.expiryDate).toLocaleDateString() : 'No expiry'}
                    </td>
                    <td>
                      <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(offer)}>
                        <i className="fas fa-edit"></i>
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(offer.id)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferManagement;
