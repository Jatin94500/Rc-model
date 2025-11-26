import React from 'react';
import { useRealtimeStock } from '../hooks/useRealtime';

const RealtimeStockIndicator = ({ productId }) => {
  const { stock, loading } = useRealtimeStock(productId);

  if (loading) return <span className="stock-loading">...</span>;
  if (!stock) return null;

  const isLowStock = stock.quantity <= (stock.lowStockThreshold || 10);
  const isOutOfStock = stock.quantity === 0;

  return (
    <div className={`stock-indicator ${isOutOfStock ? 'out-of-stock' : isLowStock ? 'low-stock' : 'in-stock'}`}>
      {isOutOfStock ? (
        <span className="stock-text">Out of Stock</span>
      ) : isLowStock ? (
        <span className="stock-text">Only {stock.quantity} left!</span>
      ) : (
        <span className="stock-text">In Stock ({stock.quantity})</span>
      )}
    </div>
  );
};

export default RealtimeStockIndicator;