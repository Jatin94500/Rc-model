const nodemailer = require('nodemailer');

const getTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'winghobbieslko@gmail.com',
      pass: process.env.EMAIL_PASS || 'esih jalv gyal qyww'
    }
  });
};

const generateInvoiceHTML = (orderData) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; background: #f5f5f5; }
    .invoice { max-width: 800px; margin: 20px auto; background: white; }
    .header { background: #ffc107; padding: 30px; text-align: center; border-bottom: 4px solid #000; }
    .header h1 { font-size: 32px; color: #000; margin-bottom: 5px; }
    .header p { color: #333; font-size: 14px; }
    .invoice-title { background: #000; color: #ffc107; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; }
    .info-section { display: flex; padding: 30px; gap: 30px; }
    .info-box { flex: 1; }
    .info-box h3 { color: #000; font-size: 14px; margin-bottom: 10px; border-bottom: 2px solid #ffc107; padding-bottom: 5px; }
    .info-box p { color: #666; font-size: 13px; line-height: 1.8; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    thead { background: #ffc107; }
    th { padding: 12px; text-align: left; font-weight: 600; color: #000; border: 1px solid #ddd; }
    td { padding: 12px; border: 1px solid #ddd; color: #333; }
    .totals { padding: 0 30px 30px; }
    .totals table { width: 350px; margin-left: auto; }
    .totals td { border: none; padding: 8px; }
    .total-row { background: #ffc107; font-size: 18px; }
    .total-row td { color: #000; font-weight: 700; }
    .footer { background: #000; color: #ffc107; padding: 30px; text-align: center; font-size: 12px; }
    .notes { background: #fff9e6; padding: 15px; margin: 20px 30px; border-left: 4px solid #ffc107; }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <h1><span style="color: #ffc107;">WING</span> HOBBIES</h1>
      <p>Your RC Adventure Starts Here</p>
      <p style="margin-top: 10px; font-size: 12px;">Email: support@winghobbies.com | Phone: +91-XXXXXXXXXX</p>
    </div>
    <div class="invoice-title">TAX INVOICE</div>
    <div class="info-section">
      <div class="info-box">
        <h3>INVOICE DETAILS</h3>
        <p><strong>Invoice No:</strong> ${orderData.orderId}</p>
        <p><strong>Date:</strong> ${new Date(orderData.createdAt).toLocaleDateString('en-IN')}</p>
        <p><strong>Payment:</strong> ${orderData.payment?.method?.toUpperCase()}</p>
        <p><strong>Status:</strong> ${orderData.status?.toUpperCase()}</p>
      </div>
      <div class="info-box">
        <h3>BILL TO</h3>
        <p><strong>${orderData.shipping.name}</strong></p>
        <p>${orderData.shipping.address}</p>
        <p>${orderData.shipping.city}, ${orderData.shipping.state} ${orderData.shipping.pincode || ''}</p>
        <p>Phone: ${orderData.shipping.phone}</p>
        <p>Email: ${orderData.shipping.email}</p>
      </div>
    </div>
    <div style="padding: 0 30px;">
      <table>
        <thead>
          <tr>
            <th style="width: 50%;">ITEM DESCRIPTION</th>
            <th style="width: 15%; text-align: center;">QTY</th>
            <th style="width: 17.5%; text-align: right;">UNIT PRICE</th>
            <th style="width: 17.5%; text-align: right;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${orderData.items.map(item => `
            <tr>
              <td><strong>${item.name}</strong></td>
              <td style="text-align: center;">${item.quantity}</td>
              <td style="text-align: right;">₹${item.price.toFixed(2)}</td>
              <td style="text-align: right;"><strong>₹${(item.price * item.quantity).toFixed(2)}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div class="totals">
      <table>
        <tr>
          <td>Subtotal:</td>
          <td style="text-align: right; font-weight: bold;">₹${orderData.summary.subtotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td>Shipping:</td>
          <td style="text-align: right; font-weight: bold;">${orderData.summary.shipping === 0 ? '<span style="color: #4caf50;">FREE</span>' : '₹' + orderData.summary.shipping.toFixed(2)}</td>
        </tr>
        ${orderData.summary.discount ? `<tr>
          <td style="color: #4caf50;">Discount:</td>
          <td style="text-align: right; font-weight: bold; color: #4caf50;">-₹${orderData.summary.discount.toFixed(2)}</td>
        </tr>` : ''}
        <tr class="total-row">
          <td>TOTAL:</td>
          <td style="text-align: right;">₹${orderData.summary.total.toFixed(2)}</td>
        </tr>
      </table>
    </div>
    <div class="notes">
      <h4 style="margin-bottom: 8px; color: #000;">PAYMENT INFORMATION</h4>
      <p style="font-size: 13px; color: #666;">Payment Method: <strong>${orderData.payment?.method === 'cod' ? 'Cash on Delivery (COD)' : 'Razorpay (Online Payment)'}</strong></p>
      ${orderData.payment?.razorpayOrderId ? `<p style="font-size: 13px; color: #666; margin-top: 5px;">Razorpay Order ID: <strong>${orderData.payment.razorpayOrderId}</strong></p>` : ''}
      ${orderData.payment?.razorpayPaymentId ? `<p style="font-size: 13px; color: #666; margin-top: 5px;">Razorpay Payment ID: <strong>${orderData.payment.razorpayPaymentId}</strong></p>` : ''}
      <p style="font-size: 13px; color: #666; margin-top: 5px;">Payment Status: <strong style="color: ${orderData.payment?.razorpayPaymentId ? '#4caf50' : '#666'};">${orderData.payment?.razorpayPaymentId ? 'PAID' : 'PENDING'}</strong></p>
      ${orderData.trackingNumber ? `<p style="font-size: 13px; color: #666; margin-top: 5px;">Tracking Number: <strong>${orderData.trackingNumber}</strong></p>` : ''}
    </div>
    <div class="notes">
      <h4 style="margin-bottom: 8px; color: #000;">TERMS & CONDITIONS</h4>
      <p style="font-size: 12px; color: #666; line-height: 1.6;">• All sales are final unless the product is defective or damaged.<br>• Returns must be initiated within 7 days of delivery.<br>• For support, contact us at support@winghobbies.com</p>
    </div>
    <div class="footer">
      <p><strong><span style="color: #ffc107;">WING</span> HOBBIES</strong> | RC Models & Accessories</p>
      <p style="margin-top: 10px;">Thank you for your business!</p>
      <p style="margin-top: 15px; font-size: 11px; color: #999;">This is a computer-generated invoice.</p>
    </div>
  </div>
</body>
</html>
  `.replace(/support@winghobbies.com/g, 'winghobbies.lko@gmail.com');
};

const generateEmailHTML = (orderData) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background: #f4f4f4; }
    .container { max-width: 650px; margin: 0 auto; background: #fff; }
    .header { background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%); padding: 40px 20px; text-align: center; }
    .header h1 { margin: 0; font-size: 36px; color: #000; letter-spacing: 2px; }
    .header p { margin: 10px 0 0; color: #333; font-size: 14px; }
    .success-badge { background: #4caf50; color: #fff; padding: 15px; text-align: center; font-size: 18px; font-weight: bold; }
    .content { padding: 30px; }
    .order-box { background: #fff9e6; border-left: 5px solid #ffc107; padding: 20px; margin: 20px 0; }
    .order-box p { margin: 8px 0; font-size: 14px; color: #333; }
    .order-box strong { color: #000; }
    .section-title { font-size: 20px; color: #000; margin: 30px 0 15px; padding-bottom: 10px; border-bottom: 3px solid #ffc107; }
    .product-item { display: table; width: 100%; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0; }
    .product-img { display: table-cell; width: 100px; vertical-align: top; }
    .product-img img { width: 90px; height: 90px; object-fit: cover; border-radius: 8px; border: 2px solid #ffc107; }
    .product-details { display: table-cell; padding-left: 15px; vertical-align: top; }
    .product-details h4 { margin: 0 0 8px; font-size: 16px; color: #000; }
    .product-details p { margin: 5px 0; font-size: 13px; color: #666; }
    .product-price { display: table-cell; width: 100px; text-align: right; vertical-align: top; font-size: 16px; font-weight: bold; color: #000; }
    .summary-table { width: 100%; margin: 20px 0; }
    .summary-table td { padding: 10px 0; font-size: 14px; }
    .summary-table .label { color: #666; }
    .summary-table .value { text-align: right; font-weight: bold; color: #000; }
    .summary-table .total-row { background: #ffc107; font-size: 18px; }
    .summary-table .total-row td { padding: 15px 10px; color: #000; font-weight: bold; }
    .address-box { background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .address-box h4 { margin: 0 0 10px; font-size: 16px; color: #000; }
    .address-box p { margin: 5px 0; font-size: 14px; color: #333; line-height: 1.6; }
    .footer { background: #000; color: #ffc107; padding: 30px; text-align: center; }
    .footer p { margin: 5px 0; font-size: 13px; }
    .footer .social { margin: 15px 0; }
    .footer .social a { color: #ffc107; text-decoration: none; margin: 0 10px; }
    .btn { display: inline-block; padding: 15px 40px; background: #ffc107; color: #000; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
    @media only screen and (max-width: 600px) {
      .product-item { display: block; }
      .product-img, .product-details, .product-price { display: block; width: 100%; text-align: left; padding: 10px 0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>WING HOBBIES</h1>
      <p>Premium RC Parts & Components</p>
    </div>
    
    <div class="success-badge">
      ✓ Order Confirmed Successfully!
    </div>
    
    <div class="content">
      <p style="font-size: 16px; color: #333; line-height: 1.6;">
        Hi <strong>${orderData.shipping.name}</strong>,
      </p>
      <p style="font-size: 14px; color: #666; line-height: 1.6; margin-top: 10px;">
        Thank you for your order! We're excited to get your RC parts to you. Your order has been confirmed and will be processed shortly.
      </p>
      
      <div class="order-box">
        <p><strong>Order ID:</strong> ${orderData.orderId}</p>
        <p><strong>Order Date:</strong> ${new Date(orderData.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p><strong>Payment Method:</strong> ${orderData.payment?.method === 'cod' ? 'Cash on Delivery (COD)' : 'Online Payment (Razorpay)'}</p>
        <p><strong>Payment Status:</strong> <span style="color: ${orderData.payment?.razorpayPaymentId ? '#4caf50' : '#ff9800'};">${orderData.payment?.razorpayPaymentId ? 'PAID ✓' : 'Pending'}</span></p>
        ${orderData.payment?.razorpayPaymentId ? `<p><strong>Payment ID:</strong> ${orderData.payment.razorpayPaymentId}</p>` : ''}
        ${orderData.trackingNumber ? `<p><strong>Tracking Number:</strong> ${orderData.trackingNumber}</p>` : ''}
        <p><strong>Estimated Delivery:</strong> ${new Date(orderData.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      
      <h3 class="section-title">Order Items</h3>
      ${orderData.items.map(item => `
        <div class="product-item">
          <div class="product-img">
            <img src="${item.image || 'https://via.placeholder.com/90x90?text=Product'}" alt="${item.name}">
          </div>
          <div class="product-details">
            <h4>${item.name}</h4>
            <p>Quantity: ${item.quantity}</p>
            <p>Unit Price: ₹${item.price.toFixed(2)}</p>
          </div>
          <div class="product-price">
            ₹${(item.price * item.quantity).toFixed(2)}
          </div>
        </div>
      `).join('')}
      
      <h3 class="section-title">Order Summary</h3>
      <table class="summary-table">
        <tr>
          <td class="label">Subtotal</td>
          <td class="value">₹${orderData.summary.subtotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td class="label">Shipping Charges</td>
          <td class="value">${orderData.summary.shipping === 0 ? '<span style="color: #4caf50;">FREE</span>' : '₹' + orderData.summary.shipping.toFixed(2)}</td>
        </tr>
        ${orderData.summary.discount ? `<tr>
          <td class="label" style="color: #4caf50;">Discount Applied</td>
          <td class="value" style="color: #4caf50;">-₹${orderData.summary.discount.toFixed(2)}</td>
        </tr>` : ''}
        <tr class="total-row">
          <td>TOTAL AMOUNT</td>
          <td>₹${orderData.summary.total.toFixed(2)}</td>
        </tr>
      </table>
      
      <h3 class="section-title">Shipping Address</h3>
      <div class="address-box">
        <h4>${orderData.shipping.name}</h4>
        <p>${orderData.shipping.address}</p>
        <p>${orderData.shipping.city}, ${orderData.shipping.state} - ${orderData.shipping.pincode || ''}</p>
        <p><strong>Phone:</strong> ${orderData.shipping.phone}</p>
        <p><strong>Email:</strong> ${orderData.shipping.email}</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <p style="font-size: 14px; color: #666; margin-bottom: 15px;">Need help with your order?</p>
        <a href="mailto:winghobbies.lko@gmail.com" class="btn">Contact Support</a>
      </div>
      
      <div style="background: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h4 style="margin: 0 0 10px; font-size: 14px; color: #000;">Important Information:</h4>
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #666; line-height: 1.8;">
          <li>You will receive a shipping confirmation email once your order is dispatched</li>
          <li>Track your order status anytime from your account dashboard</li>
          <li>For COD orders, please keep exact change ready</li>
          <li>Returns accepted within 7 days of delivery for defective items</li>
        </ul>
      </div>
    </div>
    
    <div class="footer">
      <p style="font-size: 18px; font-weight: bold; margin-bottom: 10px;">WING HOBBIES</p>
      <p>Your RC Adventure Starts Here</p>
      <div class="social">
        <a href="mailto:winghobbies.lko@gmail.com">Email Us</a> |
        <a href="tel:+919876543210">Call Us</a>
      </div>
      <p style="font-size: 11px; color: #999; margin-top: 15px;">
        © 2024 Wing Hobbies. All rights reserved.<br>
        This is an automated email. Please do not reply to this email.
      </p>
    </div>
  </div>
</body>
</html>
  `;
};

const sendOrderEmail = async (orderData) => {
  try {
    const emailHtml = generateEmailHTML(orderData);
    const transporter = getTransporter();

    await transporter.sendMail({
      from: '"Wing Hobbies" <noreply@winghobbies.com>',
      to: orderData.shipping.email,
      subject: `Order Confirmation #${orderData.orderId} - Wing Hobbies`,
      html: emailHtml
    });

    console.log(`Order email sent to ${orderData.shipping.email}`);
    return { success: true };
  } catch (err) {
    console.error('Email error:', err);
    return { success: false, error: err.message };
  }
};

module.exports = { sendOrderEmail };
