const { db } = require('../config/firebase');

async function createNotification(userId, data) {
  try {
    const docRef = db.collection('notifications').doc();
    await docRef.set({
      userId,
      ...data,
      read: false,
      createdAt: new Date()
    });
    return { success: true, id: docRef.id };
  } catch (err) {
    console.error('Notification error:', err);
    return { success: false, error: err.message };
  }
}

module.exports = { createNotification };
