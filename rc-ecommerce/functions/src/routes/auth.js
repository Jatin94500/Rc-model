const express = require('express');
const { auth, db } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const userRecord = await auth.createUser({ 
      email, 
      password, 
      displayName: name || email.split('@')[0]
    });
    
    await db.ref(`users/${userRecord.uid}`).set({
      uid: userRecord.uid,
      email,
      displayName: name || email.split('@')[0],
      name: name || '',
      phone: phone || '',
      role: 'user',
      status: 'active',
      createdAt: Date.now(),
      lastLogin: Date.now(),
      loyaltyPoints: 0,
      totalOrders: 0,
      totalSpent: 0
    });
    
    const customToken = await auth.createCustomToken(userRecord.uid);
    
    res.json({ 
      success: true, 
      data: { 
        uid: userRecord.uid, 
        email,
        name: name || email.split('@')[0],
        customToken,
        message: 'Registration successful' 
      } 
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(400).json({ 
      success: false, 
      message: err.code === 'auth/email-already-exists' ? 'Email already registered' : err.message 
    });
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
        displayName: decodedToken.name || decodedToken.email.split('@')[0],
        name: decodedToken.name || '',
        phone: decodedToken.phone_number || '',
        photoURL: decodedToken.picture || '',
        role: 'user',
        status: 'active',
        createdAt: Date.now(),
        lastLogin: Date.now(),
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: 0
      });
    } else {
      await db.ref(`users/${decodedToken.uid}`).update({ lastLogin: Date.now() });
    }
    
    const userData = (await db.ref(`users/${decodedToken.uid}`).once('value')).val();
    res.json({ success: true, data: userData });
  } catch (err) {
    console.error('Sync user error:', err);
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
