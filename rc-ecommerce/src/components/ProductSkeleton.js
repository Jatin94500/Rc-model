import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export const ProductCardSkeleton = () => (
  <div className="card border-0 shadow-sm">
    <Skeleton height={150} />
    <div className="card-body p-2">
      <Skeleton count={2} />
      <Skeleton width={80} height={24} className="mt-2" />
    </div>
  </div>
);

export const ProductListSkeleton = ({ count = 6 }) => (
  <div className="row g-2">
    {[...Array(count)].map((_, i) => (
      <div key={i} className="col-6">
        <ProductCardSkeleton />
      </div>
    ))}
  </div>
);

export default ProductCardSkeleton;
