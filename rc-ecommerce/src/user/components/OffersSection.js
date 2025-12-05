import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const OffersSection = ({ position = 'cart', onApplyCoupon, isMobile = false }) => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await api.get(`/offers?position=${position}`);
        if (res.data.success) {
          setOffers(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching offers:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, [position]);

  if (loading || offers.length === 0) return null;

  const handleApply = (couponCode) => {
    if (onApplyCoupon) {
      onApplyCoupon(couponCode);
    }
  };

  if (position === 'home') {
    return (
      <div className="my-4">
        <div id="offersCarousel" className="carousel slide" data-bs-ride="carousel" data-bs-interval="4000">
          <div className="carousel-indicators">
            {offers.map((_, idx) => (
              <button key={idx} type="button" data-bs-target="#offersCarousel" data-bs-slide-to={idx} className={idx === 0 ? 'active' : ''}></button>
            ))}
          </div>
          <div className="carousel-inner rounded">
            {offers.map((offer, idx) => (
              <div key={offer.id} className={`carousel-item ${idx === 0 ? 'active' : ''}`}>
                <img 
                  src={offer.image} 
                  alt={offer.title} 
                  className="d-block w-100" 
                  style={{height: isMobile ? '180px' : '400px', objectFit: 'cover', cursor: 'pointer'}}
                  onClick={() => offer.couponCode && handleApply(offer.couponCode)}
                />
              </div>
            ))}
          </div>
          <button className="carousel-control-prev" type="button" data-bs-target="#offersCarousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon"></span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#offersCarousel" data-bs-slide="next">
            <span className="carousel-control-next-icon"></span>
          </button>
        </div>
      </div>
    );
  }

  if (position === 'cart') {
    return (
      <div className="mb-4">
        <h5 className="fw-bold mb-3">
          <i className="fas fa-gift text-warning me-2"></i>
          Available Offers
        </h5>
        <div className={isMobile ? 'mobile-scroll d-flex gap-2 pb-2' : 'row g-3'}>
          {offers.map(offer => (
            <div key={offer.id} className={isMobile ? '' : 'col-md-4'}>
              <div 
                className="position-relative" 
                style={{cursor: 'pointer', minWidth: isMobile ? '350px' : 'auto'}}
                onClick={() => offer.couponCode && handleApply(offer.couponCode)}
              >
                <img 
                  src={offer.image} 
                  alt={offer.title} 
                  className="img-fluid rounded shadow-sm w-100" 
                  style={{height: isMobile ? '175px' : '200px', objectFit: 'cover'}}
                />
                {offer.couponCode && (
                  <div className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-75 text-white text-center py-2">
                    <small className="fw-bold">Tap to Apply</small>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (position === 'checkout') {
    return (
      <div className="mb-3">
        <h6 className="fw-bold mb-3">
          <i className="fas fa-percent text-warning me-2"></i>
          Apply Offers
        </h6>
        <div className={isMobile ? 'd-flex flex-column gap-2' : 'row g-2'}>
          {offers.slice(0, isMobile ? 2 : 3).map(offer => (
            <div key={offer.id} className={isMobile ? '' : 'col-md-4'}>
              <div className="position-relative" style={{cursor: 'pointer'}}>
                <img 
                  src={offer.image} 
                  alt={offer.title} 
                  className="img-fluid rounded shadow-sm w-100" 
                  style={{height: isMobile ? '160px' : '175px', objectFit: 'cover'}}
                />
                {offer.couponCode && (
                  <button 
                    className="btn btn-warning btn-sm position-absolute bottom-0 start-50 translate-middle-x mb-2 fw-bold"
                    onClick={() => handleApply(offer.couponCode)}
                  >
                    Apply
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

export default OffersSection;
