const express = require('express');
const router = express.Router();
const { sendOTP, verifyOTP } = require('../controllers/otpController');
const { rateLimit } = require('../middleware/rateLimit');

router.post('/send', rateLimit({ windowMs: 60000, max: 3 }), sendOTP);
router.post('/verify', rateLimit({ windowMs: 60000, max: 5 }), verifyOTP);

module.exports = router;
