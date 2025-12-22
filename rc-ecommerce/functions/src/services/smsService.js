const axios = require('axios');

const FAST2SMS_API_KEY = process.env.FAST2SMS_API_KEY;
const FAST2SMS_ENABLED = process.env.FAST2SMS_ENABLED === 'true';

const sendSMS = async (phone, message) => {
  if (!FAST2SMS_ENABLED) {
    console.log('SMS disabled. Would send:', { phone, message });
    return { success: true, message: 'SMS disabled in config' };
  }

  if (!FAST2SMS_API_KEY) {
    console.error('Fast2SMS API key not configured');
    return { success: false, message: 'SMS service not configured' };
  }

  try {
    const response = await axios.get('https://www.fast2sms.com/dev/bulkV2', {
      params: {
        authorization: FAST2SMS_API_KEY,
        message,
        numbers: phone.replace(/\D/g, '').slice(-10)
      }
    });

    return { success: true, data: response.data };
  } catch (error) {
    console.error('Fast2SMS error:', error.response?.data || error.message);
    return { success: false, message: error.message };
  }
};

const sendOrderConfirmation = async (phone, orderId, amount) => {
  const message = `Your order #${orderId} has been confirmed! Amount: Rs.${amount}. Track at winghobbies.com/orders. Thank you for shopping with Wing Hobbies!`;
  return sendSMS(phone, message);
};

const sendOrderShipped = async (phone, orderId, trackingId) => {
  const message = `Your order #${orderId} has been shipped! Tracking ID: ${trackingId}. Track at winghobbies.com/orders`;
  return sendSMS(phone, message);
};

const sendOrderDelivered = async (phone, orderId) => {
  const message = `Your order #${orderId} has been delivered! Thank you for shopping with Wing Hobbies. Rate your experience at winghobbies.com`;
  return sendSMS(phone, message);
};

module.exports = {
  sendSMS,
  sendOrderConfirmation,
  sendOrderShipped,
  sendOrderDelivered
};
