const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

async function createOrder(amount, currency = 'INR') {
  try {
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency,
      receipt: `receipt_${Date.now()}`
    });
    return { success: true, order };
  } catch (err) {
    console.error('Payment error:', err);
    return { success: false, error: err.message };
  }
}

module.exports = { createOrder };
