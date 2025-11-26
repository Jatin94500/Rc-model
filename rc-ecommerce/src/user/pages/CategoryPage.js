import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productAPI } from '../../utils/api';
import ProductCard from '../components/ProductCard';

const CategoryPage = () => {
  const { category, subcategory } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    fetchCategoryProducts();
  }, [category, subcategory, sortBy]);

  const fetchCategoryProducts = async () => {
    try {
      const categoryFilter = subcategory || category;
      const response = await productAPI.getAll({ 
        category: categoryFilter,
        sort: sortBy 
      });
      if (response.data.success) {
        setProducts(response.data.data.products || response.data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryTitle = () => {
    const titles = {
      'airplanes': 'RC Airplanes',
      'electric': 'Electric Airplanes',
      'nitro-gas': 'Nitro/Gas Airplanes',
      'turbine': 'Turbine Airplanes',
      'accessories': 'Airplane Accessories',
      'propellers': 'Propellers',
      'helicopters': 'RC Helicopters & Drones',
      'boats': 'RC Boats',
      'engines': 'RC Engines',
      'motors-escs': 'Motors, ESCs & Accessories',
      'batteries-chargers': 'Batteries & Chargers',
      'radios-servos': 'Radios & Servos',
      'accessories-materials': 'Accessories & Materials',
      'connectors-wires': 'Connectors & Wires'
    };
    return titles[subcategory || category] || 'Products';
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to="/products">Products</Link></li>
          {subcategory && (
            <li className="breadcrumb-item"><Link to={`/category/${category}`}>{category}</Link></li>
          )}
          <li className="breadcrumb-item active">{getCategoryTitle()}</li>
        </ol>
      </nav>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">{getCategoryTitle()}</h2>
        <select 
          className="form-select w-auto"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="">Sort By</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Rating</option>
          <option value="discount">Discount</option>
        </select>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-5">
          <h4>No products found in this category</h4>
          <p className="text-muted">Check back later for new arrivals!</p>
        </div>
      ) : (
        <div className="row g-4">
          {products.map(product => (
            <div key={product._id} className="col-6 col-md-4 col-lg-3">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryPage;