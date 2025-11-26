import React from 'react';
import ProductCard from './ProductCard';
import SkeletonCard from './SkeletonCard';

const ProductGrid = ({ products, loading, error, onQuickView }) => {
  if (loading) {
    return (
      <div className="row">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="col-lg-3 col-md-4 col-sm-6 mb-4">
            <SkeletonCard />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <h5>Error Loading Products</h5>
        <p>{error}</p>
        <button 
          className="btn btn-outline-danger"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
        <h4>No Products Found</h4>
        <p className="text-muted">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="row">
      {products.map((product) => {
        if (!product || !product._id) {
          console.warn('Invalid product data:', product);
          return null;
        }
        
        return (
          <div key={product._id} className="col-lg-3 col-md-4 col-sm-6 mb-4">
            <ProductCard 
              product={product} 
              onQuickView={onQuickView}
            />
          </div>
        );
      })}
    </div>
  );
};

export default ProductGrid;