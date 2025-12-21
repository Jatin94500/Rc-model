class AppError extends Error {
  constructor(message, statusCode, type = 'GENERAL') {
    super(message);
    this.statusCode = statusCode;
    this.type = type;
    this.isOperational = true;
  }
}

const errorTypes = {
  VALIDATION: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  DB_TIMEOUT: 'DB_TIMEOUT',
  PAYMENT: 'PAYMENT_ERROR',
  INVENTORY: 'INVENTORY_ERROR',
  NETWORK: 'NETWORK_ERROR',
  RATE_LIMIT: 'RATE_LIMIT'
};

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.isOperational ? err.message : 'Internal server error';
  
  console.error(`[${err.type || 'ERROR'}]`, {
    message: err.message,
    path: req.path,
    method: req.method,
    userId: req.user?.uid,
    timestamp: new Date().toISOString()
  });

  res.status(statusCode).json({
    success: false,
    message,
    type: err.type
  });
}

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const validateInput = (schema, data) => {
  const errors = [];
  for (const [key, rules] of Object.entries(schema)) {
    if (rules.required && !data[key]) errors.push(`${key} is required`);
    if (rules.type && typeof data[key] !== rules.type) errors.push(`${key} must be ${rules.type}`);
    if (rules.min && data[key] < rules.min) errors.push(`${key} must be at least ${rules.min}`);
    if (rules.max && data[key] > rules.max) errors.push(`${key} must be at most ${rules.max}`);
  }
  if (errors.length) throw new AppError(errors.join(', '), 400, errorTypes.VALIDATION);
};

const withTimeout = (promise, ms = 10000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => 
      setTimeout(() => reject(new AppError('Database timeout', 504, errorTypes.DB_TIMEOUT)), ms)
    )
  ]);
};

const retryOperation = async (fn, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
};

module.exports = errorHandler;
module.exports.AppError = AppError;
module.exports.errorTypes = errorTypes;
module.exports.asyncHandler = asyncHandler;
module.exports.validateInput = validateInput;
module.exports.withTimeout = withTimeout;
module.exports.retryOperation = retryOperation;
