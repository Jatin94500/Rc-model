import React, { useState, useEffect, useRef } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../utils/firebase';
import { productAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import { toast } from '../../utils/toast';

const initialFormState = {
  name: '',
  category: 'planes',
  price: 0,
  originalPrice: 0,
  discount: 0,
  stock: 0,
  description: '',
  inStock: 'true',
  featured: 'false',
  trending: 'false',
  highlights: '',
  whatsInBox: '',
  services: '',
  warrantyPeriod: '1 Year',
  warrantyCovered: 'Manufacturing Defects',
  warrantyNotCovered: 'Physical Damage',
  videoUrl: '',
  sellerName: 'Wing Hobbies Official',
};

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [productImages, setProductImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ category: '', inStock: '', featured: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState(initialFormState);
  const fileInputRef = useRef(null);
  const bulkFileInputRef = useRef(null);
  const [bulkUploading, setBulkUploading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { getDatabase, ref, onValue } = await import('firebase/database');
      const db = getDatabase();
      onValue(ref(db, 'categories'), (snapshot) => {
        const data = snapshot.val() || {};
        setCategories(Object.keys(data).map(id => ({ id, ...data[id] })).filter(c => c.enabled).sort((a, b) => (a.order || 0) - (b.order || 0)));
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAll();
      const productData = response.data || [];
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const fileName = `products/${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${file.name}`;
        const storageRef = ref(storage, fileName);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        uploadedUrls.push(url);
      }
      setProductImages(prev => [...prev, ...uploadedUrls]);
      toast.success(`${uploadedUrls.length} image(s) uploaded!`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload images');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index) => {
    setProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditProduct(null);
    setProductImages([]);
    setFormData(initialFormState);
  };

  const handleEdit = (product) => {
    setEditProduct(product);
    setProductImages(product.images || []);
    setFormData({
      name: product.name || '',
      category: product.category || 'planes',
      price: product.price || 0,
      originalPrice: product.originalPrice || product.price || 0,
      discount: product.discount || 0,
      stock: product.stock || 0,
      description: product.description || '',
      inStock: product.inStock ? 'true' : 'false',
      featured: product.featured ? 'true' : 'false',
      trending: product.trending ? 'true' : 'false',
      highlights: Array.isArray(product.highlights) ? product.highlights.join('\n') : '',
      whatsInBox: Array.isArray(product.whatsInBox) ? product.whatsInBox.join('\n') : '',
      services: Array.isArray(product.services) ? product.services.join('\n') : '',
      warrantyPeriod: product.warranty?.period || '1 Year',
      warrantyCovered: product.warranty?.covered || 'Manufacturing Defects',
      warrantyNotCovered: product.warranty?.notCovered || 'Physical Damage',
      videoUrl: product.videoUrl || '',
      sellerName: product.seller?.name || 'Wing Hobbies Official',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id, token);
        toast.success('Product deleted successfully!');
        await fetchProducts();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error(error.response?.data?.message || 'Failed to delete product');
      }
    }
  };

  const handleBulkUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBulkUploading(true);
    try {
      const text = await file.text();
      let products = [];

      if (file.name.endsWith('.json')) {
        products = JSON.parse(text);
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(l => l.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const product = {};
          headers.forEach((header, index) => {
            product[header] = values[index];
          });
          products.push(product);
        }
      }

      let successCount = 0;
      for (const product of products) {
        try {
          const payload = {
            name: product.name,
            category: (product.category || 'planes').toLowerCase(),
            price: parseFloat(product.price) || 0,
            originalPrice: parseFloat(product.originalPrice) || parseFloat(product.price) || 0,
            discount: parseFloat(product.discount) || 0,
            stock: parseInt(product.stock) || 0,
            description: product.description || '',
            image: product.image || '',
            images: product.images ? (Array.isArray(product.images) ? product.images : [product.images]) : [],
            inStock: product.inStock === 'true' || product.inStock === true || parseInt(product.stock) > 0,
            featured: product.featured === 'true' || product.featured === true,
            trending: product.trending === 'true' || product.trending === true,
            highlights: product.highlights ? (Array.isArray(product.highlights) ? product.highlights : product.highlights.split('|')) : [],
            whatsInBox: product.whatsInBox ? (Array.isArray(product.whatsInBox) ? product.whatsInBox : product.whatsInBox.split('|')) : [],
            services: product.services ? (Array.isArray(product.services) ? product.services : product.services.split('|')) : [],
            warranty: {
              period: product.warrantyPeriod || '1 Year',
              covered: product.warrantyCovered || 'Manufacturing Defects',
              notCovered: product.warrantyNotCovered || 'Physical Damage'
            },
            videoUrl: product.videoUrl || '',
            seller: {
              name: product.sellerName || 'Wing Hobbies Official',
              rating: 4.5,
              yearsInBusiness: 5
            }
          };

          await productAPI.create(payload, token);
          successCount++;
        } catch (err) {
          console.error(`Failed to add product: ${product.name}`, err);
        }
      }

      toast.success(`Successfully added ${successCount} out of ${products.length} products!`);
      await fetchProducts();
    } catch (error) {
      console.error('Bulk upload error:', error);
      toast.error('Failed to process file. Check format.');
    } finally {
      setBulkUploading(false);
      if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (!token) {
      toast.error('Please login as admin first');
      return;
    }

    if (!formData.name?.trim() || !formData.price || formData.price <= 0 || !formData.description?.trim()) {
      toast.error('Please fill all required fields');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        category: formData.category?.toLowerCase() || 'planes',
        price: parseFloat(formData.price),
        originalPrice: parseFloat(formData.originalPrice) || formData.price,
        discount: parseFloat(formData.discount) || 0,
        stock: parseInt(formData.stock) || 0,
        description: formData.description,
        image: productImages[0] || '',
        images: productImages,
        inStock: formData.inStock === 'true',
        featured: formData.featured === 'true',
        trending: formData.trending === 'true',
        highlights: formData.highlights?.split('\n').filter(h => h.trim()) || [],
        whatsInBox: formData.whatsInBox?.split('\n').filter(w => w.trim()) || [],
        services: formData.services?.split('\n').filter(s => s.trim()) || [],
        warranty: {
          period: formData.warrantyPeriod || '1 Year',
          covered: formData.warrantyCovered || 'Manufacturing Defects',
          notCovered: formData.warrantyNotCovered || 'Physical Damage'
        },
        videoUrl: formData.videoUrl || '',
        seller: {
          name: formData.sellerName || 'Wing Hobbies Official',
          rating: 4.5,
          yearsInBusiness: 5
        }
      };

      if (editProduct) {
        await productAPI.update(editProduct.id || editProduct._id, payload, token);
        toast.success('Product updated successfully!');
      } else {
        await productAPI.create(payload, token);
        toast.success('Product created successfully!');
      }
      
      handleCloseModal();
      await fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products
    .filter(p => {
      if (filters.category && p.category !== filters.category) return false;
      if (filters.inStock && (p.stock > 0 ? 'true' : 'false') !== filters.inStock) return false;
      if (filters.featured && (p.featured ? 'true' : 'false') !== filters.featured) return false;
      if (searchTerm && !p.name?.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <h2 className="fw-bold mb-0">Product Management</h2>
        <div className="d-flex gap-2">
          <button className="btn btn-success" onClick={() => bulkFileInputRef.current?.click()} disabled={bulkUploading}>
            <i className="fas fa-file-upload me-2"></i>
            <span className="d-none d-sm-inline">{bulkUploading ? 'Uploading...' : 'Bulk Upload'}</span>
            <span className="d-inline d-sm-none">Bulk</span>
          </button>
          <input 
            ref={bulkFileInputRef}
            type="file" 
            accept=".csv,.json" 
            style={{display: 'none'}} 
            onChange={handleBulkUpload}
          />
          <button className="btn btn-warning" onClick={() => { setEditProduct(null); setProductImages([]); setFormData(initialFormState); setShowModal(true); }}>
            <i className="fas fa-plus me-2"></i>
            <span className="d-none d-sm-inline">Add New Product</span>
            <span className="d-inline d-sm-none">Add</span>
          </button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <select 
                className="form-select" 
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <select 
                className="form-select" 
                value={filters.inStock}
                onChange={(e) => setFilters({...filters, inStock: e.target.value})}
              >
                <option value="">All Stock</option>
                <option value="true">In Stock</option>
                <option value="false">Out of Stock</option>
              </select>
            </div>
            <div className="col-md-2">
              <select 
                className="form-select" 
                value={filters.featured}
                onChange={(e) => setFilters({...filters, featured: e.target.value})}
              >
                <option value="">All Products</option>
                <option value="true">Featured</option>
                <option value="false">Not Featured</option>
              </select>
            </div>
            <div className="col-md-3">
              <button className="btn btn-outline-warning w-100" onClick={() => setFilters({ category: '', inStock: '', featured: '' })}>
                <i className="fas fa-redo me-2"></i>Reset Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="8" className="text-center py-4">Loading products...</td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan="8" className="text-center py-4">No products found. Add your first product!</td></tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id || product._id}>
                      <td className="fw-bold">#{(product.id || product._id)?.slice(-6)}</td>
                      <td>
                        <img 
                          src={product.image || product.images?.[0] || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect fill="%23ddd" width="50" height="50"/%3E%3C/svg%3E'} 
                          alt={product.name}
                          className="rounded"
                          style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                          onError={(e) => { e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect fill="%23ddd" width="50" height="50"/%3E%3C/svg%3E'; }}
                        />
                      </td>
                      <td>{product.name}</td>
                      <td><span className="badge bg-primary">{product.category}</span></td>
                      <td>
                        <div className="fw-bold text-success">₹{product.price?.toLocaleString()}</div>
                        {product.originalPrice && <small className="text-muted text-decoration-line-through">₹{product.originalPrice?.toLocaleString()}</small>}
                      </td>
                      <td>
                        {product.discount > 0 ? <span className="badge bg-success">{product.discount}% OFF</span> : <span className="badge bg-secondary">No Discount</span>}
                      </td>
                      <td>
                        <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(product)}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(product.id || product._id)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{editProduct ? 'Edit Product' : 'Add New Product'}</h5>
                <button className="btn-close" onClick={handleCloseModal}></button>
              </div>
              <div className="modal-body">
                <form>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label">Product Name</label>
                      <input type="text" className="form-control" value={formData.name} name="name" onChange={handleFormChange} required />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={formData.category} name="category" onChange={handleFormChange} required>
                        {categories.length === 0 ? (
                          <option value="">No categories available</option>
                        ) : (
                          categories.map(cat => (
                            <option key={cat.id} value={cat.slug}>{cat.name}</option>
                          ))
                        )}
                      </select>
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label">Original Price (₹)</label>
                      <input type="number" className="form-control" value={formData.originalPrice} name="originalPrice" onChange={handleFormChange} />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label">Sale Price (₹)</label>
                      <input type="number" className="form-control" value={formData.price} name="price" onChange={handleFormChange} required />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label">Discount (%)</label>
                      <input type="number" className="form-control" value={formData.discount} name="discount" onChange={handleFormChange} min="0" max="100" />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label">Stock Quantity</label>
                      <input type="number" className="form-control" value={formData.stock} name="stock" onChange={handleFormChange} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Stock Status</label>
                      <select className="form-select" value={formData.inStock} name="inStock" onChange={handleFormChange} required>
                        <option value="true">In Stock</option>
                        <option value="false">Out of Stock</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Featured</label>
                      <select className="form-select" value={formData.featured} name="featured" onChange={handleFormChange}>
                        <option value="false">No</option>
                        <option value="true">Yes</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Trending</label>
                      <select className="form-select" value={formData.trending} name="trending" onChange={handleFormChange}>
                        <option value="false">No</option>
                        <option value="true">Yes</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Description</label>
                      <textarea className="form-control" rows="3" value={formData.description} name="description" onChange={handleFormChange} required></textarea>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Highlights (one per line)</label>
                      <textarea className="form-control" rows="3" value={formData.highlights} name="highlights" onChange={handleFormChange}></textarea>
                    </div>
                    <div className="col-12">
                      <label className="form-label">What's in the Box (one per line)</label>
                      <textarea className="form-control" rows="3" value={formData.whatsInBox} name="whatsInBox" onChange={handleFormChange}></textarea>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Services (one per line)</label>
                      <textarea className="form-control" rows="2" value={formData.services} name="services" onChange={handleFormChange}></textarea>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Warranty Period</label>
                      <input type="text" className="form-control" value={formData.warrantyPeriod} name="warrantyPeriod" onChange={handleFormChange} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Warranty Covered</label>
                      <input type="text" className="form-control" value={formData.warrantyCovered} name="warrantyCovered" onChange={handleFormChange} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Not Covered</label>
                      <input type="text" className="form-control" value={formData.warrantyNotCovered} name="warrantyNotCovered" onChange={handleFormChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Video URL</label>
                      <input type="url" className="form-control" value={formData.videoUrl} name="videoUrl" onChange={handleFormChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Seller Name</label>
                      <input type="text" className="form-control" value={formData.sellerName} name="sellerName" onChange={handleFormChange} />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Product Images</label>
                      <div className="mb-3">
                        <input 
                          ref={fileInputRef}
                          type="file" 
                          className="form-control" 
                          multiple 
                          accept="image/*" 
                          onChange={handleImageUpload} 
                          disabled={uploading}
                        />
                      </div>
                      {uploading && <div className="text-info mb-2"><span className="spinner-border spinner-border-sm me-2"></span>Uploading...</div>}
                      {productImages.length > 0 && (
                        <div className="row g-2 mt-2">
                          {productImages.map((img, index) => (
                            <div key={index} className="col-6 col-md-3 position-relative">
                              <img src={img} alt={`Product ${index + 1}`} className="img-fluid rounded" style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                              <button type="button" className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" onClick={() => removeImage(index)}>
                                <i className="fas fa-times"></i>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={handleCloseModal} disabled={uploading || saving}>Cancel</button>
                <button className="btn btn-warning" onClick={handleSave} disabled={uploading || saving}>
                  {saving ? <><span className="spinner-border spinner-border-sm me-2"></span>{editProduct ? 'Updating...' : 'Creating...'}</> : editProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
