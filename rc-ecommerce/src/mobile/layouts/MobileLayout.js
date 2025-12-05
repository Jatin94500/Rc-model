import React, { useEffect } from 'react';
import '../styles/mobile.css';

const MobileLayout = ({ children }) => {
  useEffect(() => {
    document.body.classList.add('mobile-view');
    return () => document.body.classList.remove('mobile-view');
  }, []);

  return (
    <div className="mobile-page">
      {children}
    </div>
  );
};

export default MobileLayout;
