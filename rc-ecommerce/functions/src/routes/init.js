const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const admin = require('firebase-admin');
const db = admin.database();

const ADMIN_ACCOUNTS = [
  {
    email: 'superadmin@winghobbies.com',
    password: 'Super@2025',
    name: 'Super Administrator',
    role: 'super_admin',
    status: 'active'
  },
  {
    email: 'admin@winghobbies.com',
    password: 'Admin@2025',
    name: 'Main Administrator',
    role: 'admin',
    status: 'active'
  },
  {
    email: 'support@winghobbies.com',
    password: 'Support@2025',
    name: 'Customer Support',
    role: 'support',
    status: 'active'
  },
  {
    email: 'ops@winghobbies.com',
    password: 'Ops@2025',
    name: 'Operations Manager',
    role: 'ops_admin',
    status: 'active'
  },
  {
    email: 'finance@winghobbies.com',
    password: 'Finance@2025',
    name: 'Finance Manager',
    role: 'finance',
    status: 'active'
  },
  {
    email: 'risk@winghobbies.com',
    password: 'Risk@2025',
    name: 'Risk Analyst',
    role: 'risk_analyst',
    status: 'active'
  }
];

router.post('/setup-admins', async (req, res) => {
  try {
    const results = [];

    for (const account of ADMIN_ACCOUNTS) {
      const snapshot = await db.ref('admins').orderByChild('email').equalTo(account.email).once('value');
      
      if (snapshot.exists()) {
        results.push({ email: account.email, status: 'exists' });
        continue;
      }

      const hashedPassword = await bcrypt.hash(account.password, 10);
      const adminRef = db.ref('admins').push();
      await adminRef.set({
        email: account.email,
        password: hashedPassword,
        name: account.name,
        role: account.role,
        status: account.status,
        createdAt: Date.now(),
        createdBy: 'system'
      });

      results.push({ email: account.email, status: 'created', role: account.role });
    }

    res.json({
      success: true,
      message: 'Admin setup complete',
      data: { results, credentials: ADMIN_ACCOUNTS.map(a => ({ email: a.email, password: a.password, role: a.role })) }
    });
  } catch (err) {
    console.error('Setup error:', err);
    res.status(500).json({ success: false, message: 'Setup failed', error: err.message });
  }
});

module.exports = router;
