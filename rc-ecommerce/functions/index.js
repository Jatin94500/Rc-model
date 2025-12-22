const { onRequest } = require('firebase-functions/v2/https');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const { verifyToken } = require('./src/middleware/auth');
const errorHandler = require('./src/middleware/errorHandler');
const { rateLimit } = require('./src/middleware/rateLimit');

const authRoutes = require('./src/routes/auth');
const productRoutes = require('./src/routes/products');
const categoryRoutes = require('./src/routes/categories');
const bannerRoutes = require('./src/routes/banners');
const orderRoutes = require('./src/routes/orders');
const cartRoutes = require('./src/routes/cart');
const wishlistRoutes = require('./src/routes/wishlist');
const reviewRoutes = require('./src/routes/reviews');
const qnaRoutes = require('./src/routes/qna');
const userRoutes = require('./src/routes/users');
const couponRoutes = require('./src/routes/coupons');
const uploadRoutes = require('./src/routes/upload');
const paymentRoutes = require('./src/routes/payment');
const analyticsRoutes = require('./src/routes/analytics');
const notificationRoutes = require('./src/routes/notifications');
const inventoryRoutes = require('./src/routes/inventory');
const featuredRoutes = require('./src/routes/featured');
const trendingRoutes = require('./src/routes/trending');
const dealsRoutes = require('./src/routes/deals');
const settingsRoutes = require('./src/routes/settings');
const homepageRoutes = require('./src/routes/homepage');
const paymentMethodRoutes = require('./src/routes/paymentMethods');
const searchRoutes = require('./src/routes/search');
const realtimeRoutes = require('./src/routes/realtime');
const offerRoutes = require('./src/routes/offers');
const deliveryRoutes = require('./src/routes/delivery');
const salesFeaturesRoutes = require('./src/routes/salesFeatures');
const contactRoutes = require('./src/routes/contact');
const packingSlipRoutes = require('./src/routes/packingSlip');
const adminRoutes = require('./src/routes/admins');
const adminAuthRoutes = require('./src/routes/adminAuth');
const initRoutes = require('./src/routes/init');

const app = express();

app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }
  next();
});
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(rateLimit({ windowMs: 60000, max: 100 }));
app.use(verifyToken);

app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: Date.now() } });
});

app.get('/test-auth', (req, res) => {
  res.json({ 
    success: true, 
    data: { 
      authenticated: !!req.user,
      user: req.user ? { uid: req.user.uid, email: req.user.email } : null
    }
  });
});

app.use('/auth', authRoutes);
app.use('/admin-auth', adminAuthRoutes);
app.use('/admins', adminRoutes);
app.use('/init', initRoutes);
app.use('/products', productRoutes);
app.use('/categories', categoryRoutes);
app.use('/banners', bannerRoutes);
app.use('/orders', orderRoutes);
app.use('/cart', cartRoutes);
app.use('/wishlist', wishlistRoutes);
app.use('/reviews', reviewRoutes);
app.use('/qna', qnaRoutes);
app.use('/users', userRoutes);
app.use('/coupons', couponRoutes);
app.use('/upload', uploadRoutes);
app.use('/payment', rateLimit({ windowMs: 60000, max: 20 }), paymentRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/notifications', notificationRoutes);
app.use('/inventory', inventoryRoutes);
app.use('/featured', featuredRoutes);
app.use('/trending', trendingRoutes);
app.use('/deals', dealsRoutes);
app.use('/settings', settingsRoutes);
app.use('/homepage', homepageRoutes);
app.use('/payment-methods', paymentMethodRoutes);
app.use('/search', searchRoutes);
app.use('/realtime', realtimeRoutes);
app.use('/offers', offerRoutes);
app.use('/delivery', deliveryRoutes);
app.use('/sales-features', salesFeaturesRoutes);
app.use('/contact', contactRoutes);
app.use('/packing-slip', packingSlipRoutes);

app.all('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

exports.winghobbiesapi = onRequest({
  timeoutSeconds: 300,
  memory: '512MiB',
  cors: true,
  invoker: 'public'
}, app);
