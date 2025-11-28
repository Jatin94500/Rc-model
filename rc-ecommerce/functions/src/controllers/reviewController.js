const { db } = require('../config/firebase');

async function getAllReviews(req, res) {
  try {
    const allReviews = [];
    const productsSnapshot = await db.ref('products').once('value');
    const products = productsSnapshot.val() || {};
    
    for (const productId of Object.keys(products)) {
      const reviewsSnapshot = await db.ref(`reviews/${productId}`).once('value');
      const reviews = reviewsSnapshot.val() || {};
      Object.keys(reviews).forEach(reviewId => {
        allReviews.push({ id: reviewId, productId, ...reviews[reviewId] });
      });
    }
    
    res.json({ success: true, data: allReviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function getProductReviews(req, res) {
  try {
    const { productId } = req.params;
    const snapshot = await db.ref(`reviews/${productId}`).once('value');
    const data = snapshot.val() || {};
    const reviews = Object.keys(data).map(id => ({ id, productId, ...data[id] }));
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateProductRating(productId) {
  try {
    const reviewsSnapshot = await db.ref(`reviews/${productId}`).once('value');
    const reviews = reviewsSnapshot.val() || {};
    const reviewsArray = Object.values(reviews);
    
    if (reviewsArray.length === 0) {
      await db.ref(`products/${productId}`).update({
        averageRating: 0,
        totalReviews: 0
      });
      return;
    }
    
    const totalRating = reviewsArray.reduce((sum, review) => sum + (review.rating || 0), 0);
    const averageRating = (totalRating / reviewsArray.length).toFixed(1);
    
    await db.ref(`products/${productId}`).update({
      averageRating: parseFloat(averageRating),
      totalReviews: reviewsArray.length,
      rating: parseFloat(averageRating),
      reviews: reviewsArray.length
    });
  } catch (error) {
    console.error('Error updating product rating:', error);
  }
}

async function createReview(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    const { productId, rating, comment, title } = req.body;
    
    if (!productId || !rating) {
      return res.status(400).json({ success: false, message: 'Product ID and rating are required' });
    }
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    
    // Check if product exists
    const productSnapshot = await db.ref(`products/${productId}`).once('value');
    if (!productSnapshot.exists()) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    // Check if user already reviewed this product
    const existingReviewSnapshot = await db.ref(`reviews/${productId}`)
      .orderByChild('userId')
      .equalTo(req.user.uid)
      .once('value');
    
    if (existingReviewSnapshot.exists()) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
    }
    
    // Get user details
    const userSnapshot = await db.ref(`users/${req.user.uid}`).once('value');
    const userData = userSnapshot.val() || {};
    
    const reviewData = {
      userId: req.user.uid,
      userName: userData.name || req.user.email || 'Anonymous',
      userEmail: req.user.email,
      rating: Number(rating),
      comment: comment || '',
      title: title || '',
      createdAt: Date.now(),
      verified: false,
      helpful: 0
    };
    
    const ref = db.ref(`reviews/${productId}`).push();
    await ref.set(reviewData);
    
    // Update product rating
    await updateProductRating(productId);
    
    res.json({ 
      success: true, 
      data: { id: ref.key, productId, ...reviewData },
      message: 'Review submitted successfully'
    });
  } catch (err) {
    console.error('Create review error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateReview(req, res) {
  try {
    const { id } = req.params;
    const { productId, rating, comment, title } = req.body;
    
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }
    
    const snapshot = await db.ref(`reviews/${productId}/${id}`).once('value');
    if (!snapshot.exists()) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    
    const review = snapshot.val();
    if (review.userId !== req.user.uid) {
      const userSnapshot = await db.ref(`users/${req.user.uid}`).once('value');
      if (userSnapshot.val()?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }
    
    const updateData = {
      rating: rating ? Number(rating) : review.rating,
      comment: comment !== undefined ? comment : review.comment,
      title: title !== undefined ? title : review.title,
      updatedAt: Date.now()
    };
    
    await db.ref(`reviews/${productId}/${id}`).update(updateData);
    await updateProductRating(productId);
    
    res.json({ success: true, data: { id, productId, ...updateData } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function deleteReview(req, res) {
  try {
    const { id } = req.params;
    const { productId } = req.query;
    
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }
    
    const snapshot = await db.ref(`reviews/${productId}/${id}`).once('value');
    if (!snapshot.exists()) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    
    const review = snapshot.val();
    if (review.userId !== req.user.uid) {
      const userSnapshot = await db.ref(`users/${req.user.uid}`).once('value');
      if (userSnapshot.val()?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }
    
    await db.ref(`reviews/${productId}/${id}`).remove();
    await updateProductRating(productId);
    
    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getAllReviews, getProductReviews, createReview, updateReview, deleteReview };
