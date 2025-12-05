import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';

const MobileHeader = ({ title, showBack = false, actions = [] }) => {
  const navigate = useNavigate();
  const { cartItems } = useCart();
  const { user } = useAuth();

  const isHomePage = title === 'Wing Hobbies';

  return (
    <div className="bg-dark text-white shadow-sm" style={{position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1025}}>
      <div className="d-flex align-items-center justify-content-between p-3">
        <div className="d-flex align-items-center">
          {showBack && (
            <button className="btn btn-link text-white p-0 me-3" onClick={() => navigate(-1)}>
              <i className="fas fa-arrow-left fs-5"></i>
            </button>
          )}
          {isHomePage ? (
            <div className="d-flex align-items-center gap-2">
              <img 
                src={`${process.env.PUBLIC_URL}/assets/logo1.svg`}
                alt="Wing Hobbies" 
                style={{height: '35px', width: 'auto'}} 
              />
              <span className="fw-bold" style={{fontSize: '1.1rem'}}>
                <span className="text-warning">Wing</span> Hobbies
              </span>
            </div>
          ) : (
            <h6 className="mb-0 fw-bold">{title}</h6>
          )}
        </div>
        <div className="d-flex gap-3 align-items-center">
          {actions.map((action, idx) => (
            <button key={idx} className="btn btn-link text-white p-0" onClick={action.onClick}>
              <i className={`fas ${action.icon} fs-5`}></i>
            </button>
          ))}
          <button className="btn btn-link text-white p-0 position-relative" onClick={() => navigate('/cart')}>
            <i className="fas fa-shopping-cart fs-5"></i>
            {cartItems.length > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.6rem'}}>
                {cartItems.length}
              </span>
            )}
          </button>
          <button className="btn btn-link text-white p-0" onClick={() => navigate(user ? '/profile' : '/login')}>
            <i className="fas fa-user fs-5"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileHeader;
