import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDatabase, ref, onValue } from 'firebase/database';
import { SearchEngine, debounce, SearchAnalytics } from '../../utils/searchEngine';
import { getProductId } from '../../utils/idHelper';

const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchEngine, setSearchEngine] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val() || {};
      const productList = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
      setProducts(productList);
      setSearchEngine(new SearchEngine(productList));
    });
    return () => unsubscribe();
  }, []);

  const performSearch = useCallback(
    debounce((query) => {
      if (!searchEngine || !query.trim()) {
        setFilteredProducts([]);
        setSuggestions([]);
        setIsSearching(false);
        return;
      }
      
      setIsSearching(true);
      const results = searchEngine.search(query, { limit: 8 });
      const searchSuggestions = searchEngine.getSuggestions(query, 5);
      
      setFilteredProducts(results);
      setSuggestions(searchSuggestions);
      setIsSearching(false);
      
      SearchAnalytics.logSearch(query, results.length);
    }, 300),
    [searchEngine]
  );

  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      performSearch(searchQuery);
    } else {
      setFilteredProducts([]);
      setSuggestions([]);
      setIsSearching(false);
    }
  }, [searchQuery, performSearch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setShowSuggestions(false);
      setSearchQuery('');
    }
  };

  const handleSuggestionClick = (product) => {
    navigate(`/product/${getProductId(product)}`);
    setShowSuggestions(false);
    setSearchQuery('');
  };

  return (
    <div className="position-relative" ref={searchRef}>
      <form onSubmit={handleSearch} className="d-flex">
        <div className="input-group" style={{width: '400px'}}>
          <input 
            className="form-control" 
            type="search" 
            placeholder="Search products, brands, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.length > 0 && setShowSuggestions(true)}
            autoComplete="off"
          />
          <button className="btn" type="submit" style={{backgroundColor: '#ffc107', color: '#000', border: 'none'}}>
            <i className="fas fa-search"></i>
          </button>
        </div>
      </form>
      
      {(showSuggestions || isSearching) && searchQuery.trim() && (
        <div className="position-absolute w-100 bg-white shadow-lg rounded-bottom mt-1" style={{ zIndex: 1050, maxHeight: '500px', overflowY: 'auto' }}>
          {isSearching ? (
            <div className="p-3 text-center">
              <div className="spinner-border spinner-border-sm text-warning" role="status"></div>
              <small className="text-muted ms-2">Searching...</small>
            </div>
          ) : (
            <>
              {suggestions.length > 0 && (
                <div className="p-3 border-bottom">
                  <small className="text-muted fw-bold">SUGGESTIONS</small>
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {suggestions.map((suggestion, idx) => (
                      <button 
                        key={idx} 
                        className="btn btn-sm btn-outline-secondary"
                        style={{fontSize: '0.8rem', borderRadius: '20px'}}
                        onClick={() => setSearchQuery(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {filteredProducts.length > 0 ? (
                <>
                  {filteredProducts.map((product) => (
                    <div
                      key={product._id || product.id}
                      className="d-flex align-items-center p-3 border-bottom search-suggestion"
                      onClick={() => handleSuggestionClick(product)}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={(e) => e.currentTarget.classList.add('bg-light')}
                      onMouseLeave={(e) => e.currentTarget.classList.remove('bg-light')}
                    >
                      <img 
                        src={product.images?.[0] || product.image || '/assets/no-image.svg'} 
                        alt={product.name}
                        className="rounded me-3"
                        style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/assets/no-image.svg'; }}
                      />
                      <div className="flex-grow-1">
                        <h6 className="mb-1 text-dark">{product.name}</h6>
                        <small className="text-muted">{product.category}</small>
                        {product.brand && (
                          <small className="text-muted d-block">by {product.brand}</small>
                        )}
                      </div>
                      <div className="text-end">
                        <span className="text-warning fw-bold d-block">₹{product.price?.toLocaleString()}</span>
                        {product.rating && (
                          <small className="text-muted">
                            <i className="fas fa-star text-warning"></i> {product.rating}
                          </small>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="p-2 text-center border-top">
                    <button 
                      className="btn btn-sm btn-link text-primary"
                      onClick={handleSearch}
                    >
                      <i className="fas fa-search me-1"></i>
                      View all results for "{searchQuery}"
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-3 text-center text-muted">
                  <i className="fas fa-search mb-2"></i>
                  <div>No products found for "{searchQuery}"</div>
                  <button 
                    className="btn btn-sm btn-link text-primary mt-1"
                    onClick={handleSearch}
                  >
                    Search anyway
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;