const express = require('express');
const { db, admin } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const { logAudit } = require('../middleware/rbac');
const bcrypt = require('bcryptjs');
// removed jsonwebtoken in favor of Firebase custom tokens
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const snapshot = await db.ref('admins').orderByChild('email').equalTo(email).once('value');
    const admins = snapshot.val();
    
    if (!admins) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const adminId = Object.keys(admins)[0];
    const admin = admins[adminId];

    const isValid = await bcrypt.compare(password, admin.password);
    if (!isValid) {
      await logAudit('admin_login_failed', adminId, email, null, { reason: 'invalid_password' }, req.ip);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (admin.status !== 'active') {
      await logAudit('admin_login_blocked', adminId, email, null, { reason: 'account_suspended' }, req.ip);
      return res.status(403).json({ success: false, message: 'Account suspended' });
    }

    await db.ref(`admins/${adminId}`).update({ lastLogin: Date.now(), lastLoginIp: req.ip });

    // Create a Firebase custom token so the client can sign in and obtain an ID token
    const customToken = await admin.auth().createCustomToken(adminId, { role: admin.role });

    await logAudit('admin_login_success', adminId, email, null, { role: admin.role }, req.ip);

    res.json({
      success: true,
      data: {
        customToken,
        admin: {
          id: adminId,
          email: admin.email,
          name: admin.name,
          role: admin.role,
          status: admin.status
        }
      }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`admins/${req.user.uid}`).once('value');
    const admin = snapshot.val();
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    const { PERMISSIONS } = require('../middleware/rbac');
    const permissions = Object.keys(PERMISSIONS).filter(perm => 
      PERMISSIONS[perm].includes(admin.role)
    );

    res.json({
      success: true,
      data: {
        id: req.user.uid,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        status: admin.status,
        permissions,
        createdAt: admin.createdAt,
        lastLogin: admin.lastLogin
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

router.post('/logout', requireAuth, async (req, res) => {
  try {
    await logAudit('admin_logout', req.user.uid, req.user.email, null, {}, req.ip);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
});

module.exports = router;
