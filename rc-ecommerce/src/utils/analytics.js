import ReactGA from 'react-ga4';

const GA_MEASUREMENT_ID = process.env.REACT_APP_GA_MEASUREMENT_ID || 'G-XXXXXXXXXX';

export const initGA = () => {
  ReactGA.initialize(GA_MEASUREMENT_ID);
};

export const logPageView = (path) => {
  ReactGA.send({ hitType: 'pageview', page: path || window.location.pathname });
};

export const logEvent = (category, action, label, value) => {
  ReactGA.event({ category, action, label, value });
};

export const logPurchase = (orderId, value, items, shipping, tax, coupon) => {
  ReactGA.event('purchase', {
    transaction_id: orderId,
    value: value,
    currency: 'INR',
    shipping: shipping || 0,
    tax: tax || 0,
    coupon: coupon || '',
    items: items.map(item => ({
      item_id: item.productId || item.product,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity
    }))
  });
};

export const logAddToCart = (item) => {
  ReactGA.event('add_to_cart', {
    currency: 'INR',
    value: item.price,
    items: [{
      item_id: item.productId || item.id,
      item_name: item.name,
      price: item.price,
      quantity: 1
    }]
  });
};

export const logRemoveFromCart = (item) => {
  ReactGA.event('remove_from_cart', {
    currency: 'INR',
    value: item.price,
    items: [{
      item_id: item.productId || item.id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity || 1
    }]
  });
};

export const logViewItem = (item) => {
  ReactGA.event('view_item', {
    currency: 'INR',
    value: item.price,
    items: [{
      item_id: item.id,
      item_name: item.name,
      price: item.price,
      item_category: item.category
    }]
  });
};

export const logBeginCheckout = (items, value) => {
  ReactGA.event('begin_checkout', {
    currency: 'INR',
    value: value,
    items: items.map(item => ({
      item_id: item.productId || item.product,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity
    }))
  });
};

export const logSearch = (searchTerm) => {
  ReactGA.event('search', {
    search_term: searchTerm
  });
};

export const logSignUp = (method) => {
  ReactGA.event('sign_up', {
    method: method || 'email'
  });
};

export const logLogin = (method) => {
  ReactGA.event('login', {
    method: method || 'email'
  });
};

export default { initGA, logPageView, logEvent, logPurchase, logAddToCart, logRemoveFromCart, logViewItem, logBeginCheckout, logSearch, logSignUp, logLogin };
