import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const ProductQnA = ({ productId }) => {
  const [qnaList, setQnaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchQnA();
  }, [productId]);

  const fetchQnA = async () => {
    try {
      const response = await api.get(`/qna?productId=${productId}`);
      if (response.data.success) {
        setQnaList(response.data.data.qnas || []);
      }
    } catch (error) {
      console.error('Error fetching Q&A:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitQuestion = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to ask a question');
      return;
    }
    setSubmitting(true);
    try {
      const token = await user.getIdToken();
      const response = await api.post('/qna', {
        productId,
        question: newQuestion
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setQnaList([response.data.data, ...qnaList]);
        setNewQuestion('');
        setShowQuestionForm(false);
        toast.success('Question submitted successfully!');
      }
    } catch (error) {
      console.error('Error submitting question:', error);
      toast.error(error.response?.data?.message || 'Failed to submit question');
    } finally {
      setSubmitting(false);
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
      <div className="spinner-border spinner-border-sm text-warning" role="status"></div>
    </div>;
  }

  return (
    <div className="product-qna">
      {/* Ask Question Button */}
      {user && !showQuestionForm && (
        <div className="mb-4">
          <button 
            className="btn"
            style={{backgroundColor: '#ffc107', color: '#000', border: 'none', fontWeight: 'bold'}}
            onClick={() => setShowQuestionForm(true)}
          >
            <i className="fas fa-question-circle me-2"></i>
            Ask a Question
          </button>
        </div>
      )}

      {!user && (
        <div className="alert alert-info mb-4">
          <i className="fas fa-info-circle me-2"></i>
          Please login to ask questions about this product.
        </div>
      )}

      {/* Question Form */}
      {showQuestionForm && (
        <div className="card mb-4 shadow-sm">
          <div className="card-header" style={{backgroundColor: '#ffc107'}}>
            <h5 className="mb-0 fw-bold">Ask Your Question</h5>
          </div>
          <div className="card-body">
            <form onSubmit={submitQuestion}>
              <div className="mb-3">
                <label className="form-label fw-bold">Your Question</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="What would you like to know about this product?"
                  required
                ></textarea>
              </div>
              <div className="d-flex gap-2">
                <button 
                  type="submit" 
                  className="btn"
                  style={{backgroundColor: '#ffc107', color: '#000', border: 'none', fontWeight: 'bold'}}
                  disabled={submitting}
                >
                  {submitting ? <><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</> : 'Submit Question'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline-secondary"
                  onClick={() => setShowQuestionForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Q&A List */}
      <div className="qna-list">
        {qnaList.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="fas fa-question-circle fs-1 mb-3 d-block"></i>
            <p className="mb-0">No questions yet. Be the first to ask!</p>
          </div>
        ) : (
          qnaList.map((qna) => (
            <div key={qna._id || qna.id} className="qna-item mb-4 pb-4 border-bottom">
              <div className="mb-3">
                <div className="d-flex align-items-start gap-2">
                  <i className="fas fa-question-circle text-warning mt-1"></i>
                  <div className="flex-grow-1">
                    <p className="mb-1 fw-semibold">{qna.question}</p>
                    <small className="text-muted">Asked on {formatDate(qna.createdAt)}</small>
                  </div>
                </div>
              </div>
              {qna.answer ? (
                <div className="ms-4 ps-3 border-start border-success border-3">
                  <div className="d-flex align-items-start gap-2">
                    <i className="fas fa-check-circle text-success mt-1"></i>
                    <div>
                      <p className="mb-1">{qna.answer}</p>
                      <small className="text-muted">
                        Answered by {qna.answeredBy || 'Wing Hobbies'} on {formatDate(qna.answeredAt)}
                      </small>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ms-4 ps-3 border-start border-warning border-3">
                  <div className="d-flex align-items-center gap-2 text-muted">
                    <i className="fas fa-clock"></i>
                    <em>Waiting for answer...</em>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductQnA;