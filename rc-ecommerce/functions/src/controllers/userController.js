const { db } = require('../config/firebase');

async function getAllUsers(req, res) {
  try {
    const snapshot = await db.ref('users').once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function getUserDashboard(req, res) {
  try {
    const snapshot = await db.ref(`users/${req.user.uid}`).once('value');
    res.json({ success: true, data: snapshot.val() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function getUserStats(req, res) {
  try {
    const snapshot = await db.ref('orders').orderByChild('userId').equalTo(req.user.uid).once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: { orders: Object.keys(data).length } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateUser(req, res) {
  try {
    await db.ref(`users/${req.params.id}`).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateUserStatus(req, res) {
  try {
    await db.ref(`users/${req.params.id}`).update({ status: req.body.status });
    res.json({ success: true, data: { status: req.body.status } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateUserRole(req, res) {
  try {
    await db.ref(`users/${req.params.id}`).update({ role: req.body.role });
    res.json({ success: true, data: { role: req.body.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function addAddress(req, res) {
  try {
    const userRef = db.ref(`users/${req.user.uid}`);
    const snapshot = await userRef.once('value');
    const addresses = snapshot.val()?.addresses || [];
    addresses.push(req.body);
    await userRef.update({ addresses });
    res.json({ success: true, data: { addresses } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function deleteAddress(req, res) {
  try {
    const userRef = db.ref(`users/${req.user.uid}`);
    const snapshot = await userRef.once('value');
    const addresses = snapshot.val()?.addresses || [];
    const filtered = addresses.filter((_, i) => i !== parseInt(req.params.addressId));
    await userRef.update({ addresses: filtered });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getAllUsers, getUserDashboard, getUserStats, updateUser, updateUserStatus, updateUserRole, addAddress, deleteAddress };
