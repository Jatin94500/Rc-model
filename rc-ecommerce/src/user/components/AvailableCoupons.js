import React, { useState, useEffect } from 'react';
import { database } from '../../utils/firebase';
import { ref, get } from 'firebase/database';

const AvailableCoupons = ({ onApplyCoupon, isMobile = false }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveCoupons();
  }, []);

  const fetchActiveCoupons = async () => {
    try {
      const snapshot = await get(ref(database, 'coupons'));
      if (snapshot.exists()) {
        const allCoupons = snapshot.val();
        const activeCoupons = Object.entries(allCoupons)
          .filter(([id, coupon]) => {
            if (coupon.active === false || coupon.status === 'inactive') return false;
            if (coupon.expiryDate) {
              const expiryTime = typeof coupon.expiryDate === 'number' ? coupon.expiryDate : new Date(coupon.expiryDate).getTime();
              if (Date.now() > expiryTime) return false;
            }
            if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) return false;
            return true;
          })
          .map(([id, coupon]) => ({
            id,
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            minPurchase: coupon.minPurchase || 0,
            maxDiscount: coupon.maxDiscount || null,
            description: coupon.description || ''
          }));
        setCoupons(activeCoupons);
      }
    } catch (err) {
      console.error('Error fetching coupons:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-2">
        <div className="spinner-border spinner-border-sm text-warning" role="status"></div>
      </div>
    );
  }

  if (coupons.length === 0) return null;

  return (
    <div className="mb-3">
      <h6 className="fw-bold mb-2">
        <i className="fas fa-gift text-warning me-2"></i>
        Available Offers
      </h6>
      <div className={isMobile ? 'd-flex gap-2 overflow-auto pb-2' : 'row g-2'}>
        {coupons.map((coupon) => (
          <div 
            key={coupon.id} 
            className={isMobile ? 'card border-warning' : 'col-md-6'}
            style={isMobile ? {minWidth: '250px'} : {}}
          >
            <div 
              className="card border-warning cursor-pointer"
              onClick={() => onApplyCoupon(coupon.code)}
              style={{cursor: 'pointer'}}
            >
              <div className="card-body p-2">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="badge bg-warning text-dark fw-bold mb-1">
                      {coupon.code}
                    </div>
                    <div style={{fontSize: '0.75rem'}}>
                      {coupon.discountType === 'percentage' 
                        ? `${coupon.discountValue}% OFF`
                        : `₹${coupon.discountValue} OFF`
                      }
                      {coupon.maxDiscount && ` (Max ₹${coupon.maxDiscount})`}
                    </div>
                    {coupon.minPurchase > 0 && (
                      <div className="text-muted" style={{fontSize: '0.7rem'}}>
                        Min purchase: ₹{coupon.minPurchase}
                      </div>
                    )}
                  </div>
                  <button 
                    className="btn btn-sm btn-outline-warning"
                    onClick={(e) => {
                      e.stopPropagation();
                      onApplyCoupon(coupon.code);
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AvailableCoupons;
