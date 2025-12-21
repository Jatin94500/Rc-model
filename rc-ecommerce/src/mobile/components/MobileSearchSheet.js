import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDatabase, ref, onValue } from 'firebase/database';
import { SearchEngine, debounce, SearchAnalytics } from '../../utils/searchEngine';

const MobileSearchSheet = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [popularSearches, setPopularSearches] = useState([]);
  const [searchEngine, setSearchEngine] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val() || {};
      const productList = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
      setProducts(productList);
      setSearchEngine(new SearchEngine(productList));
    });
    
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));
    
    setPopularSearches(SearchAnalytics.getPopularSearches(5));
    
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

  const handleSearch = (query) => {
    if (!query.trim()) return;
    const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
    onClose();
    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  const handleProductClick = (product) => {
    if (searchQuery.trim()) {
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    }
    onClose();
    navigate(`/product/${product._id}`);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="position-fixed top-0 start-0 end-0 bottom-0 bg-dark" style={{opacity: 0.5, zIndex: 1049}} onClick={onClose} />
      <div className="position-fixed top-0 start-0 end-0 bg-white shadow-lg" style={{zIndex: 1050, maxHeight: '80vh', overflowY: 'auto'}}>
        <div className="p-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-link text-dark p-0" onClick={onClose}>
              <i className="fas fa-arrow-left fs-5"></i>
            </button>
            <div className="input-group flex-grow-1">
              <input 
                type="text" 
                className="form-control border-0 bg-light" 
                placeholder="Search products, brands, categories..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                autoFocus
                style={{fontSize: '0.9rem'}}
              />
              {searchQuery && (
                <button className="btn btn-light" onClick={() => setSearchQuery('')}>
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="p-3">
          {searchQuery.trim() ? (
            <>
              {isSearching && (
                <div className="text-center py-3">
                  <div className="spinner-border spinner-border-sm text-warning"></div>
                  <p className="text-muted mb-0 mt-2" style={{fontSize: '0.8rem'}}>Searching...</p>
                </div>
              )}
              
              {!isSearching && suggestions.length > 0 && (
                <div className="mb-3">
                  <h6 className="fw-bold mb-2" style={{fontSize: '0.8rem'}}>Suggestions</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {suggestions.map((suggestion, idx) => (
                      <button 
                        key={idx} 
                        className="btn btn-sm btn-outline-secondary" 
                        style={{fontSize: '0.75rem', borderRadius: '20px'}}
                        onClick={() => setSearchQuery(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {!isSearching && filteredProducts.length > 0 && (
                <div>
                  <h6 className="fw-bold mb-3" style={{fontSize: '0.85rem'}}>Search Results</h6>
                  {filteredProducts.map(product => (
                    <div key={product.id} className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom" onClick={() => handleProductClick(product)} style={{cursor: 'pointer'}}>
                      <img src={product.images?.[0] || product.image} alt={product.name} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px'}} />
                      <div className="flex-grow-1" style={{minWidth: 0}}>
                        <p className="mb-1 fw-semibold text-dark" style={{fontSize: '0.8rem', lineHeight: '1.2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{product.name}</p>
                        <p className="mb-0 text-success fw-bold" style={{fontSize: '0.85rem'}}>₹{product.price?.toLocaleString()}</p>
                      </div>
                      <i className="fas fa-arrow-right text-muted"></i>
                    </div>
                  ))}
                </div>
              )}
              
              {!isSearching && filteredProducts.length === 0 && (
                <div className="text-center py-4">
                  <i className="fas fa-search text-muted mb-2" style={{fontSize: '2rem'}}></i>
                  <p className="text-muted mb-0" style={{fontSize: '0.85rem'}}>No products found for "{searchQuery}"</p>
                  <p className="text-muted mb-0 mt-2" style={{fontSize: '0.75rem'}}>Try different keywords</p>
                </div>
              )}
            </>
          ) : (
            <>
              {recentSearches.length > 0 && (
                <>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0" style={{fontSize: '0.85rem'}}>Recent Searches</h6>
                    <button className="btn btn-link text-danger p-0" style={{fontSize: '0.75rem'}} onClick={() => { setRecentSearches([]); localStorage.removeItem('recentSearches'); }}>
                      Clear All
                    </button>
                  </div>
                  {recentSearches.map((search, idx) => (
                    <div key={idx} className="d-flex align-items-center justify-content-between mb-2 pb-2 border-bottom" onClick={() => handleSearch(search)} style={{cursor: 'pointer'}}>
                      <div className="d-flex align-items-center gap-2">
                        <i className="fas fa-clock text-muted" style={{fontSize: '0.9rem'}}></i>
                        <span style={{fontSize: '0.85rem'}}>{search}</span>
                      </div>
                      <i className="fas fa-arrow-up-right text-muted" style={{fontSize: '0.8rem'}}></i>
                    </div>
                  ))}
                </>
              )}
              {popularSearches.length > 0 && (
                <div className="mt-4">
                  <h6 className="fw-bold mb-3" style={{fontSize: '0.85rem'}}><i className="fas fa-fire text-warning me-2"></i>Trending Searches</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {popularSearches.map((tag, idx) => (
                      <button key={idx} className="btn btn-sm btn-outline-warning" style={{fontSize: '0.75rem', borderRadius: '20px'}} onClick={() => handleSearch(tag)}>
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default MobileSearchSheet;
