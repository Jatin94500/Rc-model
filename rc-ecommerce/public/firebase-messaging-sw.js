importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyAoV8PnJ3LVZcGZlFpMPd7Rfv_eX_gswC0",
  authDomain: "winghobbieslko.firebaseapp.com",
  projectId: "winghobbieslko",
  storageBucket: "winghobbieslko.firebasestorage.app",
  messagingSenderId: "649391829661",
  appId: "1:649391829661:web:36aa327c99522d87995a74"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo192.png',
    badge: '/logo192.png',
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
