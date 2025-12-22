# Admin Portal - Login Credentials

## 🌐 Production URL
**Admin Portal:** https://winghobbies.com/admin/login

## 🔐 Admin Access Levels

### 1. Super Admin (Full Access)
- **Email:** `superadmin@winghobbies.com`
- **Password:** `Super@2025`
- **Permissions:** Complete system control, manage all admins, view audit logs
- **URL:** https://winghobbies.com/admin/login

### 2. Admin (Management)
- **Email:** `admin@winghobbies.com`
- **Password:** `Admin@2025`
- **Permissions:** Manage users, products, orders, categories, coupons
- **URL:** https://winghobbies.com/admin/login

### 3. Support (Customer Service)
- **Email:** `support@winghobbies.com`
- **Password:** `Support@2025`
- **Permissions:** View users, orders, assist customers, limited actions
- **URL:** https://winghobbies.com/admin/login

### 4. Operations (Logistics)
- **Email:** `ops@winghobbies.com`
- **Password:** `Ops@2025`
- **Permissions:** Manage orders, delivery, inventory, packing slips
- **URL:** https://winghobbies.com/admin/login

### 5. Finance (Accounting)
- **Email:** `finance@winghobbies.com`
- **Password:** `Finance@2025`
- **Permissions:** Handle refunds, payouts, financial reports
- **URL:** https://winghobbies.com/admin/login

### 6. Risk Analyst (Fraud Detection)
- **Email:** `risk@winghobbies.com`
- **Password:** `Risk@2025`
- **Permissions:** Flag users, block accounts, view risk scores
- **URL:** https://winghobbies.com/admin/login

---

## 🚀 Setup Instructions

### Step 1: Create Admin Accounts
```bash
cd functions
node createAdmins.js
```

### Step 2: Deploy Backend
```bash
firebase deploy --only functions
```

### Step 3: Access Admin Portal
Navigate to: **https://winghobbies.com/admin/login**

---

## 📋 Features by Role

| Feature | Super Admin | Admin | Support | Ops | Finance | Risk |
|---------|-------------|-------|---------|-----|---------|------|
| View Users | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| Edit Users | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Block Users | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| View Orders | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Edit Orders | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Refunds | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Products | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Manage Admins | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Audit Logs | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 🔒 Security Features

1. **Role-Based Access Control (RBAC)**
   - Each admin has specific permissions
   - Actions are validated on backend

2. **Audit Logging**
   - Every action is logged with:
     - Who performed it
     - What was changed
     - When it happened
     - IP address

3. **Session Management**
   - JWT tokens expire after 24 hours
   - Automatic logout on token expiry

4. **Password Security**
   - Bcrypt hashing (10 rounds)
   - Change password on first login

---

## ⚠️ Important Notes

- **Change all passwords** after first login
- Never share admin credentials
- Review audit logs regularly
- Suspend unused admin accounts
- Use Super Admin sparingly

---

## 🛠️ Troubleshooting

### Can't login?
1. Check if admin account exists in Firebase
2. Verify backend is deployed
3. Check browser console for errors

### Permission denied?
1. Check your role in Firebase
2. Verify token is valid
3. Contact Super Admin

### Forgot password?
Contact Super Admin to reset via Firebase console

---

## 📞 Support

For admin access issues, contact:
- Super Admin: superadmin@winghobbies.com
- Technical Support: support@winghobbies.com
