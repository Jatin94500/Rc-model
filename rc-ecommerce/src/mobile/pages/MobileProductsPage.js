import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import MobileProductCard from '../components/MobileProductCard';
import toast from '../../utils/toast';

const MobileProductsPage = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState('default');
  const [showSearch, setShowSearch] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [showDiscountOnly, setShowDiscountOnly] = useState(false);
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const setupListeners = async () => {
      try {
        const { getDatabase, ref, onValue } = await import('firebase/database');
        const db = getDatabase();
        
        onValue(ref(db, 'products'), (snapshot) => {
          const data = snapshot.val() || {};
          const arr = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
          setAllProducts(arr);
          setLoading(false);
        });

        onValue(ref(db, 'categories'), (snapshot) => {
          const data = snapshot.val() || {};
          setCategories(Object.keys(data).map(id => ({ id, ...data[id] })));
        });
      } catch (error) {
        setLoading(false);
      }
    };
    
    setupListeners();
  }, []);

  useEffect(() => {
    let filtered = [...allProducts];
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    
    if (showDiscountOnly) {
      filtered = filtered.filter(p => p.discount > 0);
    }
    
    if (showInStockOnly) {
      filtered = filtered.filter(p => p.stock > 0);
    }
    
    switch(sortBy) {
      case 'price-low':
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-high':
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'name':
        filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'newest':
        filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
      default:
        break;
    }
    
    setProducts(filtered);
  }, [allProducts, selectedCategory, sortBy, searchQuery]);

  const handleAddToCart = async (product) => {
    if (!user) {
      navigate(`/login?redirect=/product/${product._id}`);
      return;
    }
    await addToCart({ ...product, quantity: 1 });
    toast.success('Added to cart!');
  };

  return (
    <div style={{paddingTop: '60px'}}>
      <MobileHeader title="Products" onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
      {sidebarOpen && (
        <>
          <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark" style={{opacity: 0.5, zIndex: 1040}} onClick={() => setSidebarOpen(false)}></div>
          <div className="position-fixed top-0 start-0 h-100 bg-white shadow-lg" style={{width: '280px', zIndex: 1050, overflowY: 'auto'}}>
            <div className="p-3 d-flex justify-content-between align-items-center" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
              <h6 className="fw-bold mb-0 text-dark"><i className="fas fa-bars me-2"></i>Menu</h6>
              <button className="btn btn-sm btn-dark rounded-circle" onClick={() => setSidebarOpen(false)} style={{width: '36px', height: '36px'}}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-2">
              <Link to="/" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-home text-warning me-3"></i>Home
              </Link>
              <Link to="/products" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-shopping-bag text-warning me-3"></i>Products
              </Link>
              <Link to="/cart" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-shopping-cart text-warning me-3"></i>Cart
              </Link>
              <Link to="/profile" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-user text-warning me-3"></i>Account
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-dark py-2" style={{position: 'fixed', top: '60px', left: 0, right: 0, zIndex: 1020}}>
        <div className="px-2 d-flex gap-2">
          <button 
            className={`btn btn-sm ${showSearch ? 'btn-warning text-dark' : 'btn-outline-warning text-white'}`}
            onClick={() => setShowSearch(!showSearch)}
            style={{minWidth: '45px'}}
          >
            <i className="fas fa-search"></i>
          </button>
          <button 
            className={`btn btn-sm ${showFilters ? 'btn-warning text-dark' : 'btn-outline-warning text-white'}`}
            onClick={() => setShowFilters(!showFilters)}
            style={{minWidth: '45px'}}
          >
            <i className="fas fa-filter"></i>
          </button>
          <button 
            className={`btn btn-sm flex-grow-1 ${showSort ? 'btn-warning text-dark' : 'btn-outline-warning text-white'}`}
            onClick={() => setShowSort(!showSort)}
          >
            <i className="fas fa-sort-amount-down me-2"></i>
            {sortBy === 'default' ? 'Sort' : 
             sortBy === 'price-low' ? 'Price ↑' :
             sortBy === 'price-high' ? 'Price ↓' :
             sortBy === 'name' ? 'A-Z' : 'New'}
          </button>
          <button 
            className="btn btn-sm btn-outline-warning text-white"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            style={{minWidth: '45px'}}
          >
            <i className={`fas fa-${viewMode === 'grid' ? 'list' : 'th'}`}></i>
          </button>
        </div>
      </div>

      {/* Search Dropdown */}
      {showSearch && (
        <div className="bg-white p-2 shadow-sm border-bottom">
          <div className="input-group">
            <span className="input-group-text bg-warning border-warning">
              <i className="fas fa-search text-dark"></i>
            </span>
            <input 
              type="text" 
              className="form-control border-warning" 
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button 
                className="btn btn-outline-secondary" 
                onClick={() => setSearchQuery('')}
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filters Dropdown */}
      {showFilters && (
        <div className="bg-white p-3 shadow-sm border-bottom">
          <h6 className="fw-bold mb-3">Filters</h6>
          
          <div className="mb-3">
            <label className="form-label small fw-bold">Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}</label>
            <div className="d-flex gap-2 align-items-center">
              <input 
                type="range" 
                className="form-range" 
                min="0" 
                max="50000" 
                step="500"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
              />
            </div>
          </div>
          
          <div className="form-check mb-2">
            <input 
              className="form-check-input" 
              type="checkbox" 
              id="discountOnly"
              checked={showDiscountOnly}
              onChange={(e) => setShowDiscountOnly(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="discountOnly">
              <i className="fas fa-tag text-danger me-1"></i>Show Discounted Only
            </label>
          </div>
          
          <div className="form-check mb-3">
            <input 
              className="form-check-input" 
              type="checkbox" 
              id="inStockOnly"
              checked={showInStockOnly}
              onChange={(e) => setShowInStockOnly(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="inStockOnly">
              <i className="fas fa-check-circle text-success me-1"></i>In Stock Only
            </label>
          </div>
          
          <button 
            className="btn btn-sm btn-outline-secondary w-100" 
            onClick={() => {
              setPriceRange([0, 50000]);
              setShowDiscountOnly(false);
              setShowInStockOnly(false);
            }}
          >
            <i className="fas fa-redo me-1"></i>Reset Filters
          </button>
        </div>
      )}

      {/* Sort Dropdown */}
      {showSort && (
        <div className="bg-white p-2 shadow-sm border-bottom">
          <div className="d-flex flex-column gap-2">
            <button 
              className={`btn btn-sm ${sortBy === 'default' ? 'btn-warning text-dark' : 'btn-outline-secondary'} text-start d-flex align-items-center justify-content-between`} 
              onClick={() => { setSortBy('default'); setShowSort(false); }}
            >
              <span><i className="fas fa-list me-2"></i>Default</span>
              {sortBy === 'default' && <i className="fas fa-check"></i>}
            </button>
            <button 
              className={`btn btn-sm ${sortBy === 'price-low' ? 'btn-warning text-dark' : 'btn-outline-secondary'} text-start d-flex align-items-center justify-content-between`} 
              onClick={() => { setSortBy('price-low'); setShowSort(false); }}
            >
              <span><i className="fas fa-arrow-up me-2"></i>Price: Low to High</span>
              {sortBy === 'price-low' && <i className="fas fa-check"></i>}
            </button>
            <button 
              className={`btn btn-sm ${sortBy === 'price-high' ? 'btn-warning text-dark' : 'btn-outline-secondary'} text-start d-flex align-items-center justify-content-between`} 
              onClick={() => { setSortBy('price-high'); setShowSort(false); }}
            >
              <span><i className="fas fa-arrow-down me-2"></i>Price: High to Low</span>
              {sortBy === 'price-high' && <i className="fas fa-check"></i>}
            </button>
            <button 
              className={`btn btn-sm ${sortBy === 'name' ? 'btn-warning text-dark' : 'btn-outline-secondary'} text-start d-flex align-items-center justify-content-between`} 
              onClick={() => { setSortBy('name'); setShowSort(false); }}
            >
              <span><i className="fas fa-sort-alpha-down me-2"></i>Name: A to Z</span>
              {sortBy === 'name' && <i className="fas fa-check"></i>}
            </button>
            <button 
              className={`btn btn-sm ${sortBy === 'newest' ? 'btn-warning text-dark' : 'btn-outline-secondary'} text-start d-flex align-items-center justify-content-between`} 
              onClick={() => { setSortBy('newest'); setShowSort(false); }}
            >
              <span><i className="fas fa-clock me-2"></i>Newest First</span>
              {sortBy === 'newest' && <i className="fas fa-check"></i>}
            </button>
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="bg-white py-2 shadow-sm">
        <div className="mobile-scroll d-flex gap-2 px-2">
          <button 
            className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-warning' : 'btn-outline-warning'} text-nowrap`}
            onClick={() => setSelectedCategory('all')}
          >
            All
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              className={`btn btn-sm ${selectedCategory === cat.slug ? 'btn-warning' : 'btn-outline-warning'} text-nowrap`}
              onClick={() => setSelectedCategory(cat.slug)}
            >
              <i className={cat.icon}></i> {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid/List */}
      <div className="px-2 py-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <p className="text-muted mb-0" style={{fontSize: '0.85rem'}}>
            {products.length} products found
          </p>
          {(showDiscountOnly || showInStockOnly || priceRange[1] < 50000) && (
            <span className="badge bg-warning text-dark">
              <i className="fas fa-filter me-1"></i>Filtered
            </span>
          )}
        </div>
        
        <div className={viewMode === 'grid' ? 'row g-2' : 'd-flex flex-column gap-2'}>
          {loading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="col-6">
                <div className="card border-0 shadow-sm">
                  <div className="skeleton" style={{height: '150px'}}></div>
                  <div className="card-body p-2">
                    <div className="skeleton rounded mb-2" style={{height: '15px'}}></div>
                    <div className="skeleton rounded" style={{height: '20px', width: '60%'}}></div>
                  </div>
                </div>
              </div>
            ))
          ) : products.length > 0 ? (
            products.map((product, index) => (
              <div key={product._id} className="col-6">
                <MobileProductCard product={product} onAddToCart={handleAddToCart} index={index} />
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-5">
              <i className="fas fa-box-open fs-1 text-muted mb-3"></i>
              <p className="text-muted">No products found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileProductsPage;
