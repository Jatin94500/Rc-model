import ReactGA from 'react-ga4';
import mixpanel from 'mixpanel-browser';

const TRACKING_ID = process.env.REACT_APP_GA_TRACKING_ID || 'G-XXXXXXXXXX';
const MIXPANEL_TOKEN = process.env.REACT_APP_MIXPANEL_TOKEN || '';

export const initAnalytics = () => {
  if (TRACKING_ID !== 'G-XXXXXXXXXX') {
    ReactGA.initialize(TRACKING_ID);
  }
  if (MIXPANEL_TOKEN) {
    mixpanel.init(MIXPANEL_TOKEN);
  }
};

export const trackPageView = (path) => {
  ReactGA.send({ hitType: 'pageview', page: path });
};

export const trackEvent = (category, action, label, value) => {
  ReactGA.event({ category, action, label, value });
  if (MIXPANEL_TOKEN) {
    mixpanel.track(action, { category, label, value });
  }
};

export const trackPurchase = (orderId, value, items) => {
  ReactGA.event({
    category: 'Ecommerce',
    action: 'Purchase',
    label: orderId,
    value: value
  });
  if (MIXPANEL_TOKEN) {
    mixpanel.track('Purchase', { orderId, value, items });
  }
};

export const trackAddToCart = (product) => {
  trackEvent('Ecommerce', 'Add to Cart', product.name, product.price);
};

export const trackProductView = (product) => {
  trackEvent('Ecommerce', 'Product View', product.name, product.price);
};
