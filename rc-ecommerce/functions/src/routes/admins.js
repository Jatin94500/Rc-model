const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const { checkPermission, logAudit } = require('../middleware/rbac');
const router = express.Router();

// Get all admins (super admin only)
router.get('/', requireAuth, checkPermission('system.roles'), async (req, res) => {
  try {
    const snapshot = await db.ref('admins').once('value');
    const data = snapshot.val() || {};
    const admins = Object.keys(data).map(id => ({
      id,
      email: data[id].email,
      name: data[id].name,
      role: data[id].role,
      status: data[id].status,
      createdAt: data[id].createdAt,
      lastLogin: data[id].lastLogin,
      permissions: data[id].permissions || []
    }));
    res.json({ success: true, data: admins });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching admins' });
  }
});

// Create admin (super admin only)
router.post('/', requireAuth, checkPermission('system.roles'), async (req, res) => {
  try {
    const { email, name, role, password } = req.body;
    
    const adminRef = db.ref('admins').push();
    await adminRef.set({
      email,
      name,
      role,
      status: 'active',
      createdAt: Date.now(),
      createdBy: req.user.uid
    });

    await logAudit('admin_created', req.user.uid, req.user.email, adminRef.key, { email, role }, req.ip);
    
    res.json({ success: true, data: { id: adminRef.key, email, name, role } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating admin' });
  }
});

// Update admin role (super admin only)
router.put('/:id/role', requireAuth, checkPermission('system.roles'), async (req, res) => {
  try {
    const { role } = req.body;
    await db.ref(`admins/${req.params.id}`).update({ role, updatedAt: Date.now() });
    
    await logAudit('admin_role_changed', req.user.uid, req.user.email, req.params.id, { newRole: role }, req.ip);
    
    res.json({ success: true, data: { role } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating admin role' });
  }
});

// Suspend/activate admin (super admin only)
router.put('/:id/status', requireAuth, checkPermission('system.roles'), async (req, res) => {
  try {
    const { status } = req.body;
    await db.ref(`admins/${req.params.id}`).update({ status, updatedAt: Date.now() });
    
    await logAudit('admin_status_changed', req.user.uid, req.user.email, req.params.id, { newStatus: status }, req.ip);
    
    res.json({ success: true, data: { status } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating admin status' });
  }
});

// Get audit logs (super admin & admin)
router.get('/audit-logs', requireAuth, checkPermission('system.audit'), async (req, res) => {
  try {
    const { limit = 100, startAt } = req.query;
    let query = db.ref('audit_logs').orderByChild('timestamp').limitToLast(parseInt(limit));
    
    if (startAt) {
      query = query.endAt(parseInt(startAt));
    }
    
    const snapshot = await query.once('value');
    const data = snapshot.val() || {};
    const logs = Object.keys(data).map(id => ({ id, ...data[id] })).reverse();
    
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching audit logs' });
  }
});

// Get my permissions
router.get('/my-permissions', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`admins/${req.user.uid}`).once('value');
    const admin = snapshot.val();
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    
    const { PERMISSIONS } = require('../middleware/rbac');
    const myPermissions = Object.keys(PERMISSIONS).filter(perm => 
      PERMISSIONS[perm].includes(admin.role)
    );
    
    res.json({ 
      success: true, 
      data: { 
        role: admin.role, 
        permissions: myPermissions,
        status: admin.status 
      } 
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching permissions' });
  }
});

module.exports = router;
