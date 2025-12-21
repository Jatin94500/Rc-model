# Firebase Cloud Messaging (FCM) Setup

## ✅ What's Implemented:

1. **Service Worker** (`public/firebase-messaging-sw.js`)
   - Handles background notifications
   - Shows notifications when app is closed

2. **FCM Utility** (`src/utils/fcm.js`)
   - Requests notification permission
   - Gets FCM token
   - Saves token to Firebase Database
   - Listens for foreground messages

3. **Notification Prompt** (Updated)
   - Asks users for permission
   - Saves FCM token to user profile
   - Shows toast for foreground notifications

## 🔧 Setup Steps:

### 1. Get Firebase Config
```
Firebase Console → Project Settings → General
Copy your Firebase config
```

### 2. Update Service Worker
Edit `public/firebase-messaging-sw.js`:
```javascript
firebase.initializeApp({
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
});
```

### 3. Get VAPID Key
```
Firebase Console → Project Settings → Cloud Messaging
→ Web Push certificates → Generate key pair
```

### 4. Add to .env
```env
REACT_APP_FIREBASE_VAPID_KEY=YOUR_VAPID_KEY_HERE
```

### 5. Enable FCM in Firebase
```
Firebase Console → Build → Cloud Messaging
→ Enable Cloud Messaging API
```

## 📱 How Users Receive Notifications:

### **When App is Open (Foreground)**
- Notification shows as toast message
- Handled by `onMessageListener()`

### **When App is Closed (Background)**
- Browser shows native notification
- Handled by service worker

### **Notification Types:**

**1. From Firebase Console (Manual)**
```
Firebase Console → Engage → Messaging → New Campaign
```

**2. From Backend (Automated)**
```javascript
// Example: Send order confirmation
const admin = require('firebase-admin');

await admin.messaging().send({
  token: userFcmToken,
  notification: {
    title: 'Order Confirmed! 🎉',
    body: 'Your order #WH123 has been placed'
  },
  data: {
    orderId: 'WH123',
    type: 'order_confirmation'
  }
});
```

## 🎯 Use Cases:

### 1. Order Updates
```javascript
// When order ships
{
  title: "Order Shipped! 📦",
  body: "Your order #WH123 is on the way",
  data: { orderId: "WH123", type: "shipping" }
}
```

### 2. Flash Sales
```javascript
// Campaign from console
{
  title: "⚡ Flash Sale Alert!",
  body: "50% OFF on RC Models - 2 Hours Only!",
  data: { type: "sale", category: "rc-models" }
}
```

### 3. Cart Abandonment
```javascript
// 1 hour after cart abandonment
{
  title: "Your cart is waiting! 🛒",
  body: "Complete your order and get 10% OFF",
  data: { type: "cart_reminder" }
}
```

### 4. Price Drop
```javascript
// When wishlist item price drops
{
  title: "Price Drop Alert! 💰",
  body: "RC Helicopter now ₹2,999 (was ₹3,999)",
  data: { productId: "123", type: "price_drop" }
}
```

## 🧪 Testing:

### Test from Firebase Console:
1. Go to Firebase Console → Messaging
2. Click "Send test message"
3. Add your FCM token (check browser console)
4. Send

### Test from Code:
```javascript
// In browser console after enabling notifications
console.log('FCM Token:', localStorage.getItem('fcmToken'));
```

## 📊 User Flow:

1. **User visits site** → Prompt shows after 3 seconds
2. **User clicks "Enable"** → Permission requested
3. **Permission granted** → FCM token generated
4. **Token saved** → Stored in `users/{uid}/fcmToken`
5. **Ready to receive** → Can send from console or backend

## 💰 Cost: FREE
- Unlimited notifications
- No per-message charges
- Included in Firebase Spark plan

## 🔒 Security:
- Tokens stored per user in Firebase Database
- Only authenticated users get notifications
- Tokens auto-refresh if expired

## 📝 Database Structure:
```
users/
  {userId}/
    fcmToken: "eXaMpLeToKeN..."
    notificationsEnabled: true
```

## Next Steps:
1. Update `firebase-messaging-sw.js` with your config
2. Add VAPID key to `.env`
3. Deploy and test
4. Create campaigns in Firebase Console
