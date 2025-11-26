import React, { useState, useEffect } from 'react';
import { productAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import AlertModal from '../../user/components/AlertModal';

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('sales');
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const { token } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll();
      const productData = response.data || [];
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setAlert({ show: true, type: 'error', message: 'Failed to load products' });
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFeature = async (product, type) => {
    try {
      const productId = product.id || product._id;
      const updates = {};
      
      if (type === 'featured') {
        updates.featured = !product.featured;
      } else if (type === 'trending') {
        updates.trending = !product.trending;
      }

      await productAPI.update(productId, updates, token);
      setProducts(products.map(p => 
        (p.id || p._id) === productId ? { ...p, ...updates } : p
      ));
      setAlert({ show: true, type: 'success', message: 'Product updated successfully!' });
    } catch (error) {
      console.error('Update error:', error);
      setAlert({ show: true, type: 'error', message: 'Failed to update product' });
    }
  };

  const filteredProducts = Array.isArray(products) ? products
    .filter(p => {
      if (filter === 'featured') return p.featured;
      if (filter === 'trending') return p.trending;
      if (filter === 'both') return p.featured && p.trending;
      return true;
    })
    .filter(p => {
      if (!search) return true;
      return p.name?.toLowerCase().includes(search.toLowerCase()) ||
             p.category?.toLowerCase().includes(search.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === 'sales') return (b.sold || 0) - (a.sold || 0);
      if (sortBy === 'price-high') return (b.price || 0) - (a.price || 0);
      if (sortBy === 'price-low') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return 0;
    }) : [];

  return (
    <div>
      <h2 className="fw-bold mb-4">Featured Products Management</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 mb-3">
            <div className="col-md-8">
              <input
                type="text"
                className="form-control"
                placeholder="Search products by name or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="sales">Sort by Sales (High to Low)</option>
                <option value="price-high">Price (High to Low)</option>
                <option value="price-low">Price (Low to High)</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
          </div>
          <div className="btn-group w-100" role="group">
            <button 
              className={`btn ${filter === 'all' ? 'btn-warning' : 'btn-outline-warning'}`}
              onClick={() => setFilter('all')}
            >
              All Products ({Array.isArray(products) ? products.length : 0})
            </button>
            <button 
              className={`btn ${filter === 'featured' ? 'btn-warning' : 'btn-outline-warning'}`}
              onClick={() => setFilter('featured')}
            >
              Featured ({Array.isArray(products) ? products.filter(p => p.featured).length : 0})
            </button>
            <button 
              className={`btn ${filter === 'trending' ? 'btn-warning' : 'btn-outline-warning'}`}
              onClick={() => setFilter('trending')}
            >
              Trending ({Array.isArray(products) ? products.filter(p => p.trending).length : 0})
            </button>
            <button 
              className={`btn ${filter === 'both' ? 'btn-warning' : 'btn-outline-warning'}`}
              onClick={() => setFilter('both')}
            >
              Both ({Array.isArray(products) ? products.filter(p => p.featured && p.trending).length : 0})
            </button>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sales</th>
                  <th>Featured</th>
                  <th>Trending</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="text-center py-4">Loading...</td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-4">No products found</td></tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id || product._id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <img 
                            src={product.images?.[0] || product.image} 
                            alt={product.name}
                            className="rounded me-3"
                            style={{width: '50px', height: '50px', objectFit: 'cover'}}
                          />
                          <div>
                            <div className="fw-bold">{product.name}</div>
                            <small className="text-muted">{product.category}</small>
                          </div>
                        </div>
                      </td>
                      <td className="fw-bold">₹{product.price?.toLocaleString()}</td>
                      <td>
                        <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-info">{product.sold || 0} sold</span>
                      </td>
                      <td>
                        <div className="form-check form-switch">
                          <input 
                            className="form-check-input" 
                            type="checkbox" 
                            checked={product.featured || false}
                            onChange={() => toggleFeature(product, 'featured')}
                            style={{cursor: 'pointer'}}
                          />
                        </div>
                      </td>
                      <td>
                        <div className="form-check form-switch">
                          <input 
                            className="form-check-input" 
                            type="checkbox" 
                            checked={product.trending || false}
                            onChange={() => toggleFeature(product, 'trending')}
                            style={{cursor: 'pointer'}}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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

export default FeaturedProducts;
