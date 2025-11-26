const { db } = require('../config/firebase');

async function getAllReviews(req, res) {
  try {
    const snapshot = await db.ref('reviews').once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function getProductReviews(req, res) {
  try {
    const snapshot = await db.ref('reviews').orderByChild('productId').equalTo(req.params.productId).once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function createReview(req, res) {
  try {
    const ref = db.ref('reviews').push();
    await ref.set({ ...req.body, userId: req.user.uid, createdAt: Date.now() });
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateReview(req, res) {
  try {
    const snapshot = await db.ref(`reviews/${req.params.id}`).once('value');
    if (snapshot.val().userId !== req.user.uid) {
      const userSnapshot = await db.ref(`users/${req.user.uid}`).once('value');
      if (userSnapshot.val()?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }
    await db.ref(`reviews/${req.params.id}`).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function deleteReview(req, res) {
  try {
    const snapshot = await db.ref(`reviews/${req.params.id}`).once('value');
    if (snapshot.val().userId !== req.user.uid) {
      const userSnapshot = await db.ref(`users/${req.user.uid}`).once('value');
      if (userSnapshot.val()?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }
    await db.ref(`reviews/${req.params.id}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getAllReviews, getProductReviews, createReview, updateReview, deleteReview };
