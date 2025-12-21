const { AppError, errorTypes } = require('./errorHandler');

const requestCounts = new Map();

const rateLimit = (options = {}) => {
  const { windowMs = 60000, max = 100, message = 'Too many requests' } = options;
  
  return (req, res, next) => {
    const key = req.user?.uid || req.ip || req.headers['x-forwarded-for'] || 'anonymous';
    const now = Date.now();
    
    if (!requestCounts.has(key)) {
      requestCounts.set(key, { count: 1, resetTime: now + windowMs });
      return next();
    }
    
    const record = requestCounts.get(key);
    
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return next();
    }
    
    if (record.count >= max) {
      return next(new AppError(message, 429, errorTypes.RATE_LIMIT));
    }
    
    record.count++;
    next();
  };
};

setInterval(() => {
  const now = Date.now();
  for (const [key, record] of requestCounts.entries()) {
    if (now > record.resetTime) {
      requestCounts.delete(key);
    }
  }
}, 300000); // Clean up every 5 minutes

module.exports = { rateLimit };
