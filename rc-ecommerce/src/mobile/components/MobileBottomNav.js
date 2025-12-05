import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';

const MobileBottomNav = () => {
  const location = useLocation();
  const { cartItems } = useCart();

  const navItems = [
    { path: '/', icon: 'fa-home', label: 'Home' },
    { path: '/products', icon: 'fa-th', label: 'Products' },
    { path: '/cart', icon: 'fa-shopping-cart', label: 'Cart', badge: cartItems.length },
    { path: '/profile', icon: 'fa-user', label: 'Profile' }
  ];

  return (
    <div className="mobile-bottom-nav">
      <div className="d-flex justify-content-around">
        {navItems.map(item => (
          <Link 
            key={item.path} 
            to={item.path} 
            className={`nav-item text-decoration-none ${location.pathname === item.path ? 'active' : 'text-muted'}`}
          >
            <div className="position-relative d-inline-block">
              <i className={`fas ${item.icon} fs-5`}></i>
              {item.badge > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.6rem'}}>
                  {item.badge}
                </span>
              )}
            </div>
            <div style={{fontSize: '0.7rem', marginTop: '2px'}}>{item.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MobileBottomNav;
