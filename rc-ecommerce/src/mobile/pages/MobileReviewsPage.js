import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import LazyImage from '../../components/LazyImage';
import { getDatabase, ref, onValue } from 'firebase/database';

const MobileReviewsPage = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'reviews'), (snapshot) => {
      const data = snapshot.val() || {};
      const userReviews = Object.keys(data)
        .map(id => ({ id, ...data[id] }))
        .filter(r => r.userId === user.uid)
        .sort((a, b) => b.createdAt - a.createdAt);
      setReviews(userReviews);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa'}}>
        <MobileHeader title="My Reviews" showBack />
        <div className="text-center py-5">
          <div className="spinner-border text-warning"></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa', paddingBottom: '20px'}}>
      <MobileHeader title={`My Reviews (${reviews.length})`} showBack />
      
      <div className="px-3 py-3">
        {reviews.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-star fs-1 text-muted mb-3"></i>
            <p className="text-muted mb-3">No reviews yet</p>
            <Link to="/orders" className="btn btn-warning">View Orders</Link>
          </div>
        ) : (
          reviews.map((review, idx) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className="card mb-3 shadow-sm">
                <div className="card-body p-3">
                  <div className="d-flex gap-2 mb-2">
                    {review.productImage && (
                      <LazyImage src={review.productImage} alt={review.productName} style={{width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px'}} />
                    )}
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1" style={{fontSize: '0.85rem'}}>{review.productName}</h6>
                      <div className="mb-1">
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className={`fas fa-star ${i < review.rating ? 'text-warning' : 'text-muted'}`} style={{fontSize: '0.75rem'}}></i>
                        ))}
                      </div>
                      <small className="text-muted" style={{fontSize: '0.7rem'}}>
                        {new Date(review.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})}
                      </small>
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mb-0 text-muted" style={{fontSize: '0.8rem'}}>{review.comment}</p>
                  )}
                  {review.images && review.images.length > 0 && (
                    <div className="d-flex gap-2 mt-2">
                      {review.images.map((img, i) => (
                        <LazyImage key={i} src={img} alt="Review" style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px'}} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default MobileReviewsPage;
