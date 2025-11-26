const express = require('express');
const { auth, db } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Missing email or password' });
    const userRecord = await auth.createUser({ email, password, displayName: name });
    await db.ref(`users/${userRecord.uid}`).set({
      uid: userRecord.uid, email, name: name || '', role: 'user', createdAt: Date.now(), status: 'active'
    });
    res.json({ success: true, data: { uid: userRecord.uid, email, message: 'User created. Login with Firebase Auth.' } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/login', async (req, res) => {
  res.json({ success: true, data: { message: 'Use Firebase Auth SDK for login' } });
});

router.post('/sync-user', async (req, res) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
    const decodedToken = await auth.verifyIdToken(token);
    const snapshot = await db.ref(`users/${decodedToken.uid}`).once('value');
    if (!snapshot.exists()) {
      await db.ref(`users/${decodedToken.uid}`).set({
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name || '',
        role: 'user',
        createdAt: Date.now(),
        status: 'active'
      });
    }
    res.json({ success: true, data: snapshot.val() || { uid: decodedToken.uid } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/user', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`users/${req.user.uid}`).once('value');
    res.json({ success: true, data: snapshot.val() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
