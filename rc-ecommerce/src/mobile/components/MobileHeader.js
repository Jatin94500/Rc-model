import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import MobileSearchSheet from './MobileSearchSheet';

const MobileHeader = ({ title, showBack = false, actions = [], onMenuClick, isHomePage = false }) => {
  const navigate = useNavigate();
  const { cartItems } = useCart();
  const { user } = useAuth();
  const [showSearch, setShowSearch] = useState(false);

  return (
    <div className="bg-dark text-white shadow-sm" style={{position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1025}}>
      <div className="d-flex align-items-center justify-content-between px-2 py-2">
        <div className="d-flex align-items-center" style={{minWidth: 0, flex: 1}}>
          {showBack ? (
            <button className="btn btn-link text-white p-1 me-2" onClick={() => navigate(-1)} style={{fontSize: '1.2rem'}}>
              <i className="fas fa-arrow-left"></i>
            </button>
          ) : onMenuClick ? (
            <button className="btn btn-link text-white p-1 me-2" onClick={onMenuClick} style={{fontSize: '1.2rem'}}>
              <i className="fas fa-bars"></i>
            </button>
          ) : null}
          {isHomePage ? (
            <div className="d-flex align-items-center gap-1">
              <img 
                src={`${process.env.PUBLIC_URL}/assets/logo1.svg`}
                alt="Wing Hobbies" 
                style={{height: '28px', width: 'auto'}} 
              />
              <span className="fw-bold" style={{fontSize: '0.95rem'}}>
                <span className="text-warning">Wing</span> Hobbies
              </span>
            </div>
          ) : (
            <h6 className="mb-0 fw-bold" style={{fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{title}</h6>
          )}
        </div>
        <div className="d-flex gap-2 align-items-center">
          {actions.map((action, idx) => (
            <button key={idx} className="btn btn-link text-white p-1" onClick={action.onClick} style={{fontSize: '1.1rem'}}>
              <i className={`fas ${action.icon}`}></i>
            </button>
          ))}
          <button 
            className="btn btn-link text-white p-1" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowSearch(true);
            }} 
            style={{fontSize: '1.1rem'}}
          >
            <i className="fas fa-search"></i>
          </button>
          <button 
            className="btn btn-link text-white p-1 position-relative" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate('/cart');
            }} 
            style={{fontSize: '1.1rem'}}
          >
            <i className="fas fa-shopping-cart"></i>
            {cartItems.length > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.55rem', padding: '2px 5px'}}>
                {cartItems.length}
              </span>
            )}
          </button>
          <button 
            className="btn btn-link text-white p-1" 
            onClick={() => navigate(user ? '/account' : '/login')}
            style={{fontSize: '1.1rem'}}
          >
            <i className="fas fa-user"></i>
          </button>
        </div>
      </div>
      <MobileSearchSheet isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </div>
  );
};

export default MobileHeader;
