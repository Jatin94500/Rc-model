const Razorpay = require('razorpay');

const getRazorpay = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_Rn2zVHuPW7GyVr',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4'
  });
};

async function createOrder(amount, currency = 'INR') {
  try {
    const razorpay = getRazorpay();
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
