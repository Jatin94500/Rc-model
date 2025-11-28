import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchAPI } from '../../utils/api';
import { getProductId } from '../../utils/idHelper';

const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const fetchSuggestions = async (query) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      setLoading(true);
      const response = await searchAPI.suggestions(query);
      if (response.data?.success) {
        setSuggestions(response.data.data || []);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchSuggestions(searchQuery.trim());
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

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
        <div className="input-group" style={{maxWidth: '100%'}}>
          <input 
            className="form-control" 
            type="search" 
            placeholder="Search products, brands, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
            style={{ minWidth: '0', flex: '1' }}
            autoComplete="off"
          />
          <button className="btn" type="submit" style={{backgroundColor: '#ffc107', color: '#000', border: 'none', flexShrink: '0'}}>
            <i className="fas fa-search"></i>
          </button>
        </div>
      </form>
      
      {(showSuggestions || loading) && (
        <div className="position-absolute w-100 bg-white shadow-lg rounded-bottom mt-1" style={{ zIndex: 1050, maxHeight: '400px', overflowY: 'auto' }}>
          {loading ? (
            <div className="p-3 text-center">
              <div className="spinner-border spinner-border-sm text-warning" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <small className="text-muted ms-2">Searching...</small>
            </div>
          ) : suggestions.length > 0 ? (
            <>
              {suggestions.map((product) => (
                <div
                  key={product._id || product.id}
                  className="d-flex align-items-center p-3 border-bottom search-suggestion"
                  onClick={() => handleSuggestionClick(product)}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={(e) => e.target.closest('.search-suggestion').classList.add('bg-light')}
                  onMouseLeave={(e) => e.target.closest('.search-suggestion').classList.remove('bg-light')}
                >
                  <img 
                    src={product.images?.[0] || '/assets/no-image.svg'} 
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
          ) : searchQuery.length > 1 ? (
            <div className="p-3 text-center text-muted">
              <i className="fas fa-search mb-2"></i>
              <div>No suggestions found</div>
              <button 
                className="btn btn-sm btn-link text-primary mt-1"
                onClick={handleSearch}
              >
                Search for "{searchQuery}"
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default SearchBar;