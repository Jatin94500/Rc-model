const admin = require('firebase-admin');
const bcrypt = require('bcryptjs');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://winghobbieslko-default-rtdb.firebaseio.com'
});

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

async function createAdmins() {
  console.log('🚀 Creating admin accounts...\n');

  for (const account of ADMIN_ACCOUNTS) {
    try {
      const snapshot = await db.ref('admins').orderByChild('email').equalTo(account.email).once('value');
      
      if (snapshot.exists()) {
        console.log(`⚠️  ${account.email} already exists - skipping`);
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

      console.log(`✅ Created: ${account.email} (${account.role})`);
    } catch (err) {
      console.error(`❌ Failed to create ${account.email}:`, err.message);
    }
  }

  console.log('\n✨ Admin accounts setup complete!\n');
  console.log('📋 LOGIN CREDENTIALS:\n');
  console.log('═'.repeat(60));
  ADMIN_ACCOUNTS.forEach(acc => {
    console.log(`Role: ${acc.role.toUpperCase()}`);
    console.log(`Email: ${acc.email}`);
    console.log(`Password: ${acc.password}`);
    console.log('─'.repeat(60));
  });
  console.log('\n⚠️  IMPORTANT: Change these passwords after first login!\n');

  process.exit(0);
}

createAdmins().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
