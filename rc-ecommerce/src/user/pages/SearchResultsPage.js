import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getDatabase, ref, onValue } from 'firebase/database';
import ProductCard from '../components/ProductCard';
import { SearchEngine } from '../../utils/searchEngine';

const SearchResultsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('search') || '';
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('relevance');
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val() || {};
      const productList = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
      setProducts(productList);
      
      const uniqueCategories = [...new Set(productList.map(p => p.category).filter(Boolean))];
      const uniqueBrands = [...new Set(productList.map(p => p.brand).filter(Boolean))];
      setCategories(uniqueCategories);
      setBrands(uniqueBrands);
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
    
    if (selectedBrands.length > 0) {
      results = results.filter(p => selectedBrands.includes(p.brand));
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
      case 'newest':
        results.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
      default:
        break;
    }
    
    setFilteredProducts(results);
  }, [products, query, sortBy, priceRange, selectedCategories, selectedBrands, minRating, inStock]);

  const toggleCategory = (cat) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const toggleBrand = (brand) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceRange([0, 100000]);
    setMinRating(0);
    setInStock(false);
    setSortBy('relevance');
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-light py-3 border-bottom">
        <div className="container">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <h5 className="mb-1">
                {query ? `Search results for "${query}"` : 'All Products'}
              </h5>
              <small className="text-muted">{filteredProducts.length} products found</small>
            </div>
            <select 
              className="form-select w-auto"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="relevance">Relevance</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="row">
          <div className="col-lg-3">
            <div className="card border-0 shadow-sm sticky-top" style={{top: '80px'}}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">Filters</h6>
                  <button className="btn btn-sm btn-link text-danger" onClick={clearFilters}>
                    Clear All
                  </button>
                </div>

                <div className="mb-4">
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
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3">Category</h6>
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

                <div className="mb-4">
                  <h6 className="fw-bold mb-3">Price Range</h6>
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
                  <input 
                    type="range" 
                    className="form-range" 
                    min="0" 
                    max="100000" 
                    step="500"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], +e.target.value])}
                  />
                  <small className="text-muted">₹{priceRange[0]} - ₹{priceRange[1]}</small>
                </div>

                {brands.length > 0 && (
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3">Brand</h6>
                    {brands.slice(0, 8).map(brand => (
                      <div key={brand} className="form-check mb-2">
                        <input 
                          className="form-check-input" 
                          type="checkbox" 
                          checked={selectedBrands.includes(brand)}
                          onChange={() => toggleBrand(brand)}
                          id={`brand-${brand}`}
                        />
                        <label className="form-check-label" htmlFor={`brand-${brand}`}>
                          {brand}
                        </label>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mb-4">
                  <h6 className="fw-bold mb-3">Customer Rating</h6>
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
            </div>
          </div>

          <div className="col-lg-9">
            {filteredProducts.length > 0 ? (
              <div className="row g-3">
                {filteredProducts.map(product => (
                  <div key={product._id || product.id} className="col-md-4 col-sm-6">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="fas fa-search fa-3x text-muted mb-3"></i>
                <h5>No products found</h5>
                <p className="text-muted">Try adjusting your filters or search query</p>
                <button className="btn btn-warning" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchResultsPage;
