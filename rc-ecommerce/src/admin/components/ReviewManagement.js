import React, { useState, useEffect } from 'react';
import { reviewAPI, qnaAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [qnaList, setQnaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reviews');
  const [answerText, setAnswerText] = useState({});
  const { token } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const reviewsRes = await reviewAPI.getAll();
      setReviews(reviewsRes.data || []);

      const qnaRes = await qnaAPI.getAll();
      setQnaList(qnaRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setReviews([]);
      setQnaList([]);
    } finally {
      setLoading(false);
    }
  };

  const answerQuestion = async (qnaId) => {
    try {
      const answer = answerText[qnaId];
      if (!answer?.trim()) return;

      await qnaAPI.answer(qnaId, { answer }, token);
      
      setQnaList(qnaList.map(qna => 
        (qna.id || qna._id) === qnaId 
          ? { ...qna, answer, answeredBy: 'Admin', answeredAt: new Date() }
          : qna
      ));
      
      setAnswerText({ ...answerText, [qnaId]: '' });
    } catch (error) {
      console.error('Error answering question:', error);
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await reviewAPI.delete(reviewId, token);
      setReviews(reviews.filter(review => (review.id || review._id) !== reviewId));
    } catch (error) {
      console.error('Error deleting review:', error);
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
    return <div className="text-center py-5">
      <div className="spinner-border text-warning" role="status"></div>
    </div>;
  }

  return (
    <div className="review-management">
      <h2 className="mb-4">Review & Q&A Management</h2>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({reviews.length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'qna' ? 'active' : ''}`}
            onClick={() => setActiveTab('qna')}
          >
            Q&A ({qnaList.filter(q => !q.answer).length} pending)
          </button>
        </li>
      </ul>

      {activeTab === 'reviews' && (
        <div className="reviews-tab">
          {reviews.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="fas fa-star fs-1 mb-3"></i>
              <p>No reviews yet</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Product</th>
                    <th>Customer</th>
                    <th>Rating</th>
                    <th>Review</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((review) => (
                    <tr key={review.id || review._id}>
                      <td>
                        <div className="fw-bold">{review.productName || 'Product'}</div>
                      </td>
                      <td>{review.userName || 'Anonymous'}</td>
                      <td>
                        <div className="text-warning">
                          {[...Array(review.rating || 0)].map((_, i) => 
                            <i key={i} className="fas fa-star"></i>
                          )}
                          <span className="ms-1">({review.rating})</span>
                        </div>
                      </td>
                      <td>
                        {review.title && <div className="fw-bold">{review.title}</div>}
                        <div className="text-truncate" style={{maxWidth: '200px'}}>
                          {review.comment}
                        </div>
                      </td>
                      <td>{formatDate(review.createdAt)}</td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => deleteReview(review.id || review._id)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'qna' && (
        <div className="qna-tab">
          {qnaList.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="fas fa-question-circle fs-1 mb-3"></i>
              <p>No questions yet</p>
            </div>
          ) : (
            <div className="qna-list">
              {qnaList.map((qna) => {
                const qnaId = qna.id || qna._id;
                return (
                  <div key={qnaId} className="card mb-3">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h6 className="mb-1">Question from {qna.userName || 'Anonymous'}</h6>
                          <small className="text-muted">
                            {formatDate(qna.createdAt)}
                          </small>
                        </div>
                        <span className={`badge ${qna.answer ? 'bg-success' : 'bg-warning'}`}>
                          {qna.answer ? 'Answered' : 'Pending'}
                        </span>
                      </div>
                      
                      <div className="mb-3">
                        <strong>Q:</strong> {qna.question}
                      </div>

                      {qna.answer ? (
                        <div className="bg-light p-3 rounded">
                          <strong>A:</strong> {qna.answer}
                          <br />
                          <small className="text-muted">
                            Answered on {formatDate(qna.answeredAt)}
                          </small>
                        </div>
                      ) : (
                        <div className="answer-form">
                          <div className="mb-2">
                            <textarea
                              className="form-control"
                              rows="3"
                              placeholder="Type your answer..."
                              value={answerText[qnaId] || ''}
                              onChange={(e) => setAnswerText({
                                ...answerText,
                                [qnaId]: e.target.value
                              })}
                            ></textarea>
                          </div>
                          <button 
                            className="btn btn-warning btn-sm"
                            onClick={() => answerQuestion(qnaId)}
                            disabled={!answerText[qnaId]?.trim()}
                          >
                            Submit Answer
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewManagement;
