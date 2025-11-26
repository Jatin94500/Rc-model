// Standardized ID helper to prevent ID-related errors across the application

export const getId = (obj) => {
  if (!obj) return null;
  return obj._id || obj.id || null;
};

export const getProductId = (product) => getId(product);
export const getUserId = (user) => getId(user);
export const getOrderId = (order) => getId(order);
export const getCartId = (cart) => getId(cart);

export const getOrderDisplayId = (order) => {
  return order?.orderId || getId(order);
};

export const getCategoryId = (category) => getId(category);
export const getBannerId = (banner) => getId(banner);
export const getCouponId = (coupon) => getId(coupon);
export const getReviewId = (review) => getId(review);
export const getQnaId = (qna) => getId(qna);

// Generate unique ID for client-side operations
export const generateTempId = () => {
  return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Validate if ID is valid (not null, undefined, or empty)
export const isValidId = (id) => {
  return id && id !== null && id !== undefined && id !== '';
};

// Compare two objects by their IDs
export const isSameId = (obj1, obj2) => {
  const id1 = getId(obj1);
  const id2 = getId(obj2);
  return id1 && id2 && id1 === id2;
};

// Extract multiple IDs from array of objects
export const getIds = (objects) => {
  if (!Array.isArray(objects)) return [];
  return objects.map(getId).filter(isValidId);
};

export default {
  getId,
  getProductId,
  getUserId,
  getOrderId,
  getCartId,
  getOrderDisplayId,
  getCategoryId,
  getBannerId,
  getCouponId,
  getReviewId,
  getQnaId,
  generateTempId,
  isValidId,
  isSameId,
  getIds
};
