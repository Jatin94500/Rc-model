import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getDatabase, ref, onValue } from 'firebase/database';
import MobileHeader from '../components/MobileHeader';
import MobileProductCard from '../components/MobileProductCard';
import { SearchEngine } from '../../utils/searchEngine';
import { useCart } from '../../user/context/CartContext';

const MobileSearchResultsPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('search') || '';
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [categories, setCategories] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val() || {};
      const productList = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
      setProducts(productList);
      
      const uniqueCategories = [...new Set(productList.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!products.length) return;
    
    let results = products;
    
    if (query.trim()) {
      const searchEngine = new SearchEngine(products);
      results = searchEngine.search(query);
    }
    
    if (selectedCategories.length > 0) {
      results = results.filter(p => selectedCategories.includes(p.category));
    }
    
    results = results.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    
    if (minRating > 0) {
      results = results.filter(p => (p.rating || 0) >= minRating);
    }
    
    if (inStock) {
      results = results.filter(p => p.stock > 0);
    }
    
    switch (sortBy) {
      case 'price-low':
        results.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        results.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        break;
    }
    
    setFilteredProducts(results);
  }, [products, query, sortBy, priceRange, selectedCategories, minRating, inStock]);

  const toggleCategory = (cat) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 100000]);
    setMinRating(0);
    setInStock(false);
  };

  const handleAddToCart = async (product) => {
    await addToCart(product);
  };

  if (loading) {
    return (
      <div>
        <MobileHeader title="Search" />
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status"></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', paddingBottom: '80px'}}>
      <MobileHeader title={query ? `"${query}"` : 'Search'} />
      
      <div className="bg-light p-2 d-flex gap-2 sticky-top" style={{top: '60px', zIndex: 100}}>
        <button 
          className="btn btn-sm btn-outline-dark flex-grow-1"
          onClick={() => setShowFilters(true)}
        >
          <i className="fas fa-filter me-1"></i>Filters
        </button>
        <select 
          className="form-select form-select-sm flex-grow-1"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="relevance">Relevance</option>
          <option value="price-low">Price ↑</option>
          <option value="price-high">Price ↓</option>
          <option value="rating">Rating</option>
        </select>
      </div>

      <div className="p-2">
        <small className="text-muted">{filteredProducts.length} products found</small>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="row g-2 p-2">
          {filteredProducts.map((product, idx) => (
            <div key={product._id || product.id} className="col-6">
              <MobileProductCard 
                product={product} 
                onAddToCart={handleAddToCart}
                index={idx}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <i className="fas fa-search fa-3x text-muted mb-3"></i>
          <h6>No products found</h6>
          <p className="text-muted small">Try different filters</p>
        </div>
      )}

      {showFilters && (
        <>
          <div 
            className="position-fixed top-0 start-0 w-100 h-100 bg-dark" 
            style={{opacity: 0.5, zIndex: 1040}}
            onClick={() => setShowFilters(false)}
          ></div>
          <div 
            className="position-fixed bottom-0 start-0 w-100 bg-white shadow-lg" 
            style={{zIndex: 1050, maxHeight: '80vh', overflowY: 'auto', borderRadius: '20px 20px 0 0'}}
          >
            <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Filters</h6>
              <button className="btn btn-sm btn-link text-danger" onClick={clearFilters}>
                Clear All
              </button>
            </div>

            <div className="p-3">
              <div className="mb-3">
                <div className="form-check">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    id="inStock"
                  />
                  <label className="form-check-label" htmlFor="inStock">
                    In Stock Only
                  </label>
                </div>
              </div>

              {categories.length > 0 && (
                <div className="mb-3">
                  <h6 className="fw-bold mb-2">Category</h6>
                  {categories.map(cat => (
                    <div key={cat} className="form-check mb-2">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        id={`cat-${cat}`}
                      />
                      <label className="form-check-label" htmlFor={`cat-${cat}`}>
                        {cat}
                      </label>
                    </div>
                  ))}
                </div>
              )}

              <div className="mb-3">
                <h6 className="fw-bold mb-2">Price Range</h6>
                <div className="d-flex gap-2 mb-2">
                  <input 
                    type="number" 
                    className="form-control form-control-sm" 
                    placeholder="Min"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([+e.target.value, priceRange[1]])}
                  />
                  <input 
                    type="number" 
                    className="form-control form-control-sm" 
                    placeholder="Max"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], +e.target.value])}
                  />
                </div>
                <small className="text-muted">₹{priceRange[0]} - ₹{priceRange[1]}</small>
              </div>

              <div className="mb-3">
                <h6 className="fw-bold mb-2">Rating</h6>
                {[4, 3, 2, 1].map(rating => (
                  <div key={rating} className="form-check mb-2">
                    <input 
                      className="form-check-input" 
                      type="radio" 
                      name="rating"
                      checked={minRating === rating}
                      onChange={() => setMinRating(rating)}
                      id={`rating-${rating}`}
                    />
                    <label className="form-check-label" htmlFor={`rating-${rating}`}>
                      {rating}★ & above
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 border-top">
              <button 
                className="btn btn-warning w-100 fw-bold"
                onClick={() => setShowFilters(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MobileSearchResultsPage;
