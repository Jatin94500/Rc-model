import React from 'react';
import LazyLoad from 'react-lazyload';

const OptimizedImage = ({ src, alt, className, style, onClick, placeholder }) => {
  return (
    <LazyLoad
      height={200}
      offset={100}
      once
      placeholder={
        <div style={{
          background: '#f0f0f0',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...style
        }}>
          {placeholder || '...'}
        </div>
      }
    >
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        onClick={onClick}
        loading="lazy"
      />
    </LazyLoad>
  );
};

export default OptimizedImage;
