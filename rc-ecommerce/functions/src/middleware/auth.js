const { auth, db } = require('../config/firebase');
const { AppError, errorTypes, withTimeout } = require('./errorHandler');

const tokenCache = new Map();

async function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    if (tokenCache.has(token)) {
      req.user = tokenCache.get(token);
      return next();
    }
    
    const decodedToken = await auth.verifyIdToken(token);
    tokenCache.set(token, decodedToken);
    setTimeout(() => tokenCache.delete(token), 3600000); // 1 hour cache
    req.user = decodedToken;
    next();
  } catch (err) {
    req.user = null;
    next();
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED));
  }
  next();
}

async function requireAdmin(req, res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED));
  }
  try {
    const snapshot = await withTimeout(db.ref(`users/${req.user.uid}`).once('value'));
    if (!snapshot.exists() || snapshot.val().role !== 'admin') {
      return next(new AppError('Admin access required', 403, errorTypes.UNAUTHORIZED));
    }
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { verifyToken, requireAuth, requireAdmin };
