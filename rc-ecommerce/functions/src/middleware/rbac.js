const { db } = require('../config/firebase');

const PERMISSIONS = {
  // User Management
  'users.view': ['super_admin', 'admin', 'support', 'risk_analyst'],
  'users.edit': ['super_admin', 'admin'],
  'users.block': ['super_admin', 'admin', 'risk_analyst'],
  'users.delete': ['super_admin'],
  
  // Order Management
  'orders.view': ['super_admin', 'admin', 'support', 'ops_admin', 'finance'],
  'orders.edit': ['super_admin', 'admin', 'ops_admin'],
  'orders.cancel': ['super_admin', 'admin', 'support'],
  'orders.refund': ['super_admin', 'admin', 'finance'],
  
  // Product Management
  'products.view': ['super_admin', 'admin', 'ops_admin'],
  'products.create': ['super_admin', 'admin'],
  'products.edit': ['super_admin', 'admin'],
  'products.delete': ['super_admin', 'admin'],
  
  // Financial
  'finance.view': ['super_admin', 'admin', 'finance'],
  'finance.refund': ['super_admin', 'finance'],
  'finance.payout': ['super_admin', 'finance'],
  
  // Risk & Fraud
  'risk.view': ['super_admin', 'admin', 'risk_analyst'],
  'risk.flag': ['super_admin', 'risk_analyst'],
  'risk.block': ['super_admin', 'risk_analyst'],
  
  // System
  'system.settings': ['super_admin'],
  'system.roles': ['super_admin'],
  'system.audit': ['super_admin', 'admin']
};

const logAudit = async (action, adminId, adminEmail, targetId, details, ip) => {
  try {
    const auditRef = db.ref('audit_logs').push();
    await auditRef.set({
      action,
      adminId,
      adminEmail,
      targetId,
      details,
      ip,
      timestamp: Date.now()
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }
};

const checkPermission = (permission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const adminSnapshot = await db.ref(`admins/${req.user.uid}`).once('value');
      const admin = adminSnapshot.val();

      if (!admin || !admin.role) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      if (admin.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Account suspended' });
      }

      const allowedRoles = PERMISSIONS[permission] || [];
      if (!allowedRoles.includes(admin.role)) {
        await logAudit(
          'permission_denied',
          req.user.uid,
          req.user.email,
          null,
          { permission, role: admin.role },
          req.ip
        );
        return res.status(403).json({ success: false, message: 'Insufficient permissions' });
      }

      req.admin = admin;
      next();
    } catch (err) {
      console.error('Permission check error:', err);
      res.status(500).json({ success: false, message: 'Permission check failed' });
    }
  };
};

module.exports = { checkPermission, logAudit, PERMISSIONS };
