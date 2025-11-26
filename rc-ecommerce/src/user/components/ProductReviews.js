import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../../utils/api';

const ProductReviews = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    reviewText: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/reviews?productId=${productId}`);
      if (response.data.success) {
        setReviews(response.data.data.reviews || []);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to submit a review');
      return;
    }
    try {
      const response = await api.post('/reviews', {
        productId: productId,
        rating: newReview.rating,
        comment: newReview.reviewText
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setReviews([response.data.data, ...reviews]);
        setNewReview({ rating: 5, title: '', reviewText: '' });
        setShowReviewForm(false);
        if (window.showToast) window.showToast('Review submitted successfully!', 'success');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      alert(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const markHelpful = async (reviewId) => {
    try {
      await api.post(`/reviews/${reviewId}/helpful`);
      fetchReviews(); // Refresh reviews
    } catch (error) {
      console.error('Error marking helpful:', error);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Recently';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return <div className="text-center py-4">
      <div className="spinner-border spinner-border-sm" role="status"></div>
    </div>;
  }

  return (
    <div className="product-reviews">
      {/* Write Review Button */}
      {user && !showReviewForm && (
        <div className="mb-4">
          <button 
            className="btn btn-warning"
            onClick={() => setShowReviewForm(true)}
          >
            <i className="fas fa-star me-2"></i>
            Write a Review
          </button>
        </div>
      )}

      {/* Review Form */}
      {showReviewForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Write Your Review</h5>
          </div>
          <div className="card-body">
            <form onSubmit={submitReview}>
              <div className="mb-3">
                <label className="form-label">Rating</label>
                <div className="rating-input">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      className={`btn btn-link p-0 me-1 ${star <= newReview.rating ? 'text-warning' : 'text-muted'}`}
                      onClick={() => setNewReview({...newReview, rating: star})}
                    >
                      <i className="fas fa-star fs-4"></i>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Review Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={newReview.title}
                  onChange={(e) => setNewReview({...newReview, title: e.target.value})}
                  placeholder="Summarize your review"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Your Review</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={newReview.reviewText}
                  onChange={(e) => setNewReview({...newReview, reviewText: e.target.value})}
                  placeholder="Tell others about your experience"
                  required
                ></textarea>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-warning">
                  Submit Review
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline-secondary"
                  onClick={() => setShowReviewForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="reviews-list">
        {reviews.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="fas fa-star fs-1 mb-3"></i>
            <p>No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review._id || review.id} className="review-item mb-4 pb-4 border-bottom">
              <div className="d-flex mb-2">
                <div className="bg-warning text-white rounded-circle d-flex align-items-center justify-content-center me-3" 
                     style={{width: '40px', height: '40px', minWidth: '40px'}}>
                  <span className="fw-bold">
                    {(review.user?.name || review.userName || 'User').split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between">
                    <div>
                      <h6 className="mb-0">{review.user?.name || review.userName || 'Anonymous'}</h6>
                      <div className="text-warning small">
                        {[...Array(review.rating)].map((_, i) => 
                          <i key={i} className="fas fa-star"></i>
                        )}
                        {[...Array(5 - review.rating)].map((_, i) => 
                          <i key={i} className="far fa-star"></i>
                        )}
                      </div>
                    </div>
                    <small className="text-muted">{formatDate(review.createdAt)}</small>
                  </div>
                  {review.title && (
                    <h6 className="mt-2 mb-1">{review.title}</h6>
                  )}
                  <p className="mt-2 mb-2">{review.comment || review.reviewText}</p>
                  {review.verified && (
                    <span className="badge bg-success me-2">
                      <i className="fas fa-check-circle me-1"></i>Verified Purchase
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductReviews;