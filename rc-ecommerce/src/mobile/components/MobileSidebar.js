import React from 'react';
import { Link } from 'react-router-dom';

const MobileSidebar = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark" style={{opacity: 0.5, zIndex: 1040}} onClick={onClose}></div>
      <div className="position-fixed top-0 start-0 h-100 bg-white shadow-lg" style={{width: '260px', zIndex: 1050, overflowY: 'auto'}}>
        <div className="px-3 py-2 d-flex justify-content-between align-items-center" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
          <h6 className="fw-bold mb-0 text-dark" style={{fontSize: '0.95rem'}}><i className="fas fa-bars me-2"></i>Menu</h6>
          <button className="btn btn-sm btn-dark rounded-circle" onClick={onClose} style={{width: '30px', height: '30px', padding: 0, fontSize: '0.85rem'}}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="p-2">
          <Link to="/" className="d-block text-decoration-none text-dark p-2 rounded mb-1" onClick={onClose} style={{fontSize: '0.9rem'}}>
            <i className="fas fa-home text-warning me-2" style={{width: '20px'}}></i>Home
          </Link>
          <Link to="/products" className="d-block text-decoration-none text-dark p-2 rounded mb-1" onClick={onClose} style={{fontSize: '0.9rem'}}>
            <i className="fas fa-shopping-bag text-warning me-2" style={{width: '20px'}}></i>Products
          </Link>
          <Link to="/cart" className="d-block text-decoration-none text-dark p-2 rounded mb-1" onClick={onClose} style={{fontSize: '0.9rem'}}>
            <i className="fas fa-shopping-cart text-warning me-2" style={{width: '20px'}}></i>Cart
          </Link>
          <Link to="/orders" className="d-block text-decoration-none text-dark p-2 rounded mb-1" onClick={onClose} style={{fontSize: '0.9rem'}}>
            <i className="fas fa-box text-warning me-2" style={{width: '20px'}}></i>Orders
          </Link>
          <Link to="/wishlist" className="d-block text-decoration-none text-dark p-2 rounded mb-1" onClick={onClose} style={{fontSize: '0.9rem'}}>
            <i className="fas fa-heart text-warning me-2" style={{width: '20px'}}></i>Wishlist
          </Link>
          <Link to="/account" className="d-block text-decoration-none text-dark p-2 rounded mb-1" onClick={onClose} style={{fontSize: '0.9rem'}}>
            <i className="fas fa-user text-warning me-2" style={{width: '20px'}}></i>Account
          </Link>
        </div>
      </div>
    </>
  );
};

export default MobileSidebar;
