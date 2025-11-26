import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reviewAPI } from '../../utils/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from '../../utils/toast';

const ReviewsPage = () => {
  const { user, token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    if (user && token) {
      fetchUserReviews();
    }
  }, [user, token]);

  const fetchUserReviews = async () => {
    try {
      setLoading(true);
      const response = await reviewAPI.getAll({ userId: user.uid }, token);
      setReviews(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review.id);
    setEditForm({
      rating: review.rating,
      comment: review.comment
    });
  };

  const handleUpdateReview = async (reviewId) => {
    try {
      await reviewAPI.update(reviewId, editForm, token);
      setReviews(prev => prev.map(review => 
        review.id === reviewId 
          ? { ...review, ...editForm, updatedAt: new Date().toISOString() }
          : review
      ));
      setEditingReview(null);
      toast.success('Review updated successfully');
    } catch (error) {
      toast.error('Failed to update review');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;

    try {
      await reviewAPI.delete(reviewId, token);
      setReviews(prev => prev.filter(review => review.id !== reviewId));
      toast.success('Review deleted successfully');
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  const getFilteredReviews = () => {
    if (filter === 'all') return reviews;
    if (filter === 'pending') return reviews.filter(r => r.status === 'pending');
    if (filter === 'approved') return reviews.filter(r => r.status === 'approved');
    if (filter === 'high-rated') return reviews.filter(r => r.rating >= 4);
    return reviews;
  };

  const renderStars = (rating, interactive = false, onChange = null) => {
    return (
      <div className="d-flex">
        {[1, 2, 3, 4, 5].map(star => (
          <i
            key={star}
            className={`fas fa-star ${star <= rating ? 'text-warning' : 'text-muted'} ${interactive ? 'cursor-pointer' : ''}`}
            onClick={interactive ? () => onChange(star) : undefined}
            style={interactive ? { cursor: 'pointer' } : {}}
          ></i>
        ))}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h4>Please login to view your reviews</h4>
        <Link to="/login" className="btn btn-warning mt-3">Login</Link>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  const filteredReviews = getFilteredReviews();

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold mb-1">My Reviews</h2>
              <p className="text-muted mb-0">Manage your product reviews</p>
            </div>
            <div>
              <span className="badge bg-warning text-dark fs-6">
                {reviews.length} Total Reviews
              </span>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="card mb-4">
            <div className="card-header">
              <ul className="nav nav-tabs card-header-tabs">
                <li className="nav-item">
                  <button 
                    className={`nav-link ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                  >
                    All ({reviews.length})
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${filter === 'approved' ? 'active' : ''}`}
                    onClick={() => setFilter('approved')}
                  >
                    Published
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                  >
                    Pending
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${filter === 'high-rated' ? 'active' : ''}`}
                    onClick={() => setFilter('high-rated')}
                  >
                    High Rated (4-5★)
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="fas fa-star display-1 text-muted mb-3"></i>
                <h5 className="text-muted">No reviews found</h5>
                <p className="text-muted">
                  {filter === 'all' 
                    ? "You haven't written any reviews yet" 
                    : `No reviews in the ${filter} category`}
                </p>
                <Link to="/orders" className="btn btn-warning">
                  <i className="fas fa-shopping-bag me-2"></i>View Orders to Review
                </Link>
              </div>
            </div>
          ) : (
            <div className="row g-4">
              {filteredReviews.map((review) => (
                <div key={review.id} className="col-12">
                  <div className="card">
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-3">
                          <img 
                            src={review.product?.images?.[0] || '/assets/no-image.svg'} 
                            alt={review.product?.name}
                            className="img-fluid rounded"
                            style={{ height: '150px', objectFit: 'cover', width: '100%' }}
                          />
                        </div>
                        <div className="col-md-9">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h5 className="mb-1">
                                <Link 
                                  to={`/product/${review.productId}`} 
                                  className="text-decoration-none text-dark"
                                >
                                  {review.product?.name || 'Product'}
                                </Link>
                              </h5>
                              <div className="d-flex align-items-center mb-2">
                                {editingReview === review.id ? (
                                  renderStars(editForm.rating, true, (rating) => 
                                    setEditForm({ ...editForm, rating })
                                  )
                                ) : (
                                  renderStars(review.rating)
                                )}
                                <span className="ms-2 text-muted">
                                  ({review.rating}/5)
                                </span>
                                <span className={`badge ms-2 ${
                                  review.status === 'approved' ? 'bg-success' : 
                                  review.status === 'pending' ? 'bg-warning' : 'bg-secondary'
                                }`}>
                                  {review.status}
                                </span>
                              </div>
                            </div>
                            <div className="dropdown">
                              <button 
                                className="btn btn-sm btn-outline-secondary dropdown-toggle" 
                                type="button" 
                                data-bs-toggle="dropdown"
                              >
                                <i className="fas fa-ellipsis-v"></i>
                              </button>
                              <ul className="dropdown-menu">
                                <li>
                                  <button 
                                    className="dropdown-item"
                                    onClick={() => handleEditReview(review)}
                                  >
                                    <i className="fas fa-edit me-2"></i>Edit
                                  </button>
                                </li>
                                <li>
                                  <button 
                                    className="dropdown-item text-danger"
                                    onClick={() => handleDeleteReview(review.id)}
                                  >
                                    <i className="fas fa-trash me-2"></i>Delete
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </div>

                          {editingReview === review.id ? (
                            <div>
                              <textarea
                                className="form-control mb-3"
                                rows="3"
                                value={editForm.comment}
                                onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
                                placeholder="Update your review..."
                              />
                              <div>
                                <button 
                                  className="btn btn-warning btn-sm me-2"
                                  onClick={() => handleUpdateReview(review.id)}
                                >
                                  Save Changes
                                </button>
                                <button 
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => setEditingReview(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-muted mb-2">{review.comment}</p>
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted">
                                  <i className="fas fa-clock me-1"></i>
                                  Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                                  {review.updatedAt !== review.createdAt && (
                                    <span> (Updated {new Date(review.updatedAt).toLocaleDateString()})</span>
                                  )}
                                </small>
                                {review.helpfulCount > 0 && (
                                  <small className="text-success">
                                    <i className="fas fa-thumbs-up me-1"></i>
                                    {review.helpfulCount} found helpful
                                  </small>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Statistics */}
          {reviews.length > 0 && (
            <div className="card mt-4">
              <div className="card-header">
                <h5 className="mb-0">Review Statistics</h5>
              </div>
              <div className="card-body">
                <div className="row text-center">
                  <div className="col-md-3">
                    <h4 className="text-warning">
                      {(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)}
                    </h4>
                    <small className="text-muted">Average Rating</small>
                  </div>
                  <div className="col-md-3">
                    <h4 className="text-success">
                      {reviews.filter(r => r.status === 'approved').length}
                    </h4>
                    <small className="text-muted">Published</small>
                  </div>
                  <div className="col-md-3">
                    <h4 className="text-info">
                      {reviews.filter(r => r.status === 'pending').length}
                    </h4>
                    <small className="text-muted">Pending</small>
                  </div>
                  <div className="col-md-3">
                    <h4 className="text-primary">
                      {reviews.reduce((sum, r) => sum + (r.helpfulCount || 0), 0)}
                    </h4>
                    <small className="text-muted">Total Helpful Votes</small>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;