import React from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import ProductCard from './ProductCard';
import { FiLoader } from 'react-icons/fi';

const InfiniteProducts = ({ products, hasMore, loadMore }) => {
  return (
    <InfiniteScroll
      dataLength={products.length}
      next={loadMore}
      hasMore={hasMore}
      loader={
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <FiLoader style={{ animation: 'spin 1s linear infinite', fontSize: '24px' }} />
        </div>
      }
      endMessage={
        <p style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
          You've seen all products
        </p>
      }
    >
      <div className="row g-4">
        {products.map(product => (
          <div key={product.id} className="col-md-4 col-lg-3">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </InfiniteScroll>
  );
};

export default InfiniteProducts;
