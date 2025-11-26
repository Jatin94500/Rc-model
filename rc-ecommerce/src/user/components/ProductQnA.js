import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../../utils/api';

const ProductQnA = ({ productId }) => {
  const [qnaList, setQnaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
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
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to ask a question');
      return;
    }
    try {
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
        if (window.showToast) window.showToast('Question submitted successfully!', 'success');
      }
    } catch (error) {
      console.error('Error submitting question:', error);
      alert(error.response?.data?.message || 'Failed to submit question');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Recently';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    });
  };

  if (loading) {
    return <div className="text-center py-4">
      <div className="spinner-border spinner-border-sm" role="status"></div>
    </div>;
  }

  return (
    <div className="product-qna">
      {/* Ask Question Button */}
      {user && !showQuestionForm && (
        <div className="mb-4">
          <button 
            className="btn btn-warning"
            onClick={() => setShowQuestionForm(true)}
          >
            <i className="fas fa-question-circle me-2"></i>
            Ask a Question
          </button>
        </div>
      )}

      {/* Question Form */}
      {showQuestionForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Ask Your Question</h5>
          </div>
          <div className="card-body">
            <form onSubmit={submitQuestion}>
              <div className="mb-3">
                <label className="form-label">Your Question</label>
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
                <button type="submit" className="btn btn-warning">
                  Submit Question
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline-secondary"
                  onClick={() => setShowQuestionForm(false)}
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
          <div className="text-center py-4 text-muted">
            <i className="fas fa-question-circle fs-1 mb-3"></i>
            <p>No questions yet. Be the first to ask!</p>
          </div>
        ) : (
          qnaList.map((qna) => (
            <div key={qna._id || qna.id} className="qna-item mb-4 pb-4 border-bottom">
              <div className="mb-2">
                <strong>Q:</strong> {qna.question}
                <small className="text-muted ms-2">- {formatDate(qna.createdAt)}</small>
              </div>
              {qna.answer ? (
                <div className="ms-4">
                  <strong>A:</strong> {qna.answer}
                  <br />
                  <small className="text-muted">
                    Answered by {qna.answeredBy} on {formatDate(qna.answeredAt)}
                  </small>
                </div>
              ) : (
                <div className="ms-4 text-muted">
                  <em>Waiting for answer...</em>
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