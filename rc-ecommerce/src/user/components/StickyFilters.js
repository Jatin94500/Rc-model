import React from 'react';
import { FiFilter } from 'react-icons/fi';

const StickyFilters = ({ children, title = "Filters" }) => {
  return (
    <div style={{
      position: 'sticky',
      top: '80px',
      maxHeight: 'calc(100vh - 100px)',
      overflowY: 'auto',
      background: '#fff',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '20px',
        fontSize: '18px',
        fontWeight: '600'
      }}>
        <FiFilter />
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
};

export default StickyFilters;
