import React, { useState } from 'react';
import { FiZoomIn } from 'react-icons/fi';

const ImageZoom = ({ src, alt }) => {
  const [zoomed, setZoomed] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPosition({ x, y });
  };

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        cursor: zoomed ? 'zoom-out' : 'zoom-in'
      }}
      onMouseEnter={() => setZoomed(true)}
      onMouseLeave={() => setZoomed(false)}
      onMouseMove={handleMouseMove}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: '100%',
          transform: zoomed ? 'scale(2)' : 'scale(1)',
          transformOrigin: `${position.x}% ${position.y}%`,
          transition: 'transform 0.3s ease'
        }}
      />
      {!zoomed && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'rgba(0,0,0,0.5)',
          color: '#fff',
          padding: '8px',
          borderRadius: '4px'
        }}>
          <FiZoomIn />
        </div>
      )}
    </div>
  );
};

export default ImageZoom;
