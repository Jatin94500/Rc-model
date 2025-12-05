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
  const itemsHtml = orderData.items.map(item => `
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 20px; ${orderData.items.indexOf(item) > 0 ? 'border-top: 1px solid #e7e7e7; padding-top: 15px;' : ''}">
      <tr>
        <td width="30%" align="center" style="padding-right: 15px;">
          <img src="${item.image || 'https://via.placeholder.com/100x100?text=Product'}" alt="${item.name}" style="width: 100%; max-width: 100px; height: auto;">
        </td>
        <td width="50%" style="padding: 0 15px;">
          <p style="margin: 0 0 5px 0; font-weight: bold; font-size: 14px;">${item.name}</p>
          <p style="margin: 0; font-size: 12px; color: #666;">Quantity: ${item.quantity}</p>
        </td>
        <td width="20%" align="right" style="font-weight: bold; font-size: 14px;">₹${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    </table>
  `).join('');

  return `
<!DOCTYPE HTML PUBLIC "-//W3C//DTD XHTML 1.0 Transitional //EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style type="text/css">
    @media only screen and (max-width: 620px) {
      .u-row-container { max-width: 100% !important; padding-left: 0px !important; padding-right: 0px !important; }
      .u-row { width: 100% !important; }
      .u-col { display: block !important; width: 100% !important; min-width: 320px !important; }
    }
    body { margin: 0; padding: 0; }
    table, td, tr { border-collapse: collapse; vertical-align: top; }
    .btn { display: inline-block; padding: 12px 30px; background-color: #ffc107; color: #000; text-decoration: none; border-radius: 4px; font-weight: bold; }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 20px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border: 2px solid #ffc107;">
          <tr>
            <td align="center" style="padding: 30px; background-color: #ffc107;">
              <h1 style="margin: 0; font-size: 28px;"><span style="color: #000;">WING</span> <span style="color: #000;">HOBBIES</span></h1>
              <p style="margin: 5px 0 0 0; color: #333; font-size: 14px;">Your RC Adventure Starts Here</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 20px; background-color: #ffffff;">
              <h2 style="margin: 0 0 15px 0; font-size: 22px; color: #000;">✓ Order Confirmed!</h2>
              <p style="margin: 0 0 15px 0; font-size: 14px; line-height: 1.6; color: #333;">
                Thank you for your order! Your order has been confirmed and will be shipped soon.
              </p>
              <div style="background: #fff9e6; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;">
                <p style="margin: 0; font-size: 14px; color: #333;"><strong>Order ID:</strong> ${orderData.orderId}</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; color: #333;"><strong>Payment Method:</strong> ${orderData.payment?.method === 'cod' ? 'Cash on Delivery (COD)' : 'Razorpay (Online Payment)'}</p>
                ${orderData.payment?.razorpayPaymentId ? `<p style="margin: 5px 0 0 0; font-size: 14px; color: #333;"><strong>Payment ID:</strong> ${orderData.payment.razorpayPaymentId}</p>` : ''}
                <p style="margin: 5px 0 0 0; font-size: 14px; color: #333;"><strong>Payment Status:</strong> ${orderData.payment?.razorpayPaymentId ? '<span style="color: #4caf50;">PAID</span>' : 'Pending'}</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; color: #333;"><strong>Estimated Delivery:</strong> ${new Date(orderData.estimatedDelivery).toLocaleDateString('en-IN')}</p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 20px; background-color: #f9f9f9; border-top: 2px solid #ffc107;">
              <h3 style="margin: 0 0 20px 0; font-size: 18px; color: #000; text-align: center;">ORDER SUMMARY</h3>
              ${itemsHtml}
              <table width="100%" cellpadding="0" cellspacing="0" style="border-top: 2px solid #ddd; padding-top: 15px; margin-top: 15px;">
                <tr>
                  <td align="right" style="padding: 8px 0; font-size: 14px;">Subtotal:</td>
                  <td align="right" style="padding: 8px 0; font-size: 14px; font-weight: bold; width: 100px;">₹${orderData.summary.subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                  <td align="right" style="padding: 8px 0; font-size: 14px;">Shipping:</td>
                  <td align="right" style="padding: 8px 0; font-size: 14px; font-weight: bold; width: 100px;">${orderData.summary.shipping === 0 ? '<span style="color: #4caf50;">FREE</span>' : '₹' + orderData.summary.shipping.toFixed(2)}</td>
                </tr>
                ${orderData.summary.discount ? `<tr>
                  <td align="right" style="padding: 8px 0; font-size: 14px; color: #4caf50;">Discount:</td>
                  <td align="right" style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #4caf50; width: 100px;">-₹${orderData.summary.discount.toFixed(2)}</td>
                </tr>` : ''}
                <tr style="border-top: 2px solid #000; background: #ffc107;">
                  <td align="right" style="padding: 12px 8px; font-size: 16px; font-weight: bold;">TOTAL:</td>
                  <td align="right" style="padding: 12px 8px; font-size: 16px; font-weight: bold; width: 100px;">₹${orderData.summary.total.toFixed(2)}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 20px; background-color: #ffffff;">
              <h3 style="margin: 0 0 15px 0; font-size: 16px; color: #000;">SHIPPING ADDRESS</h3>
              <p style="margin: 0; font-size: 14px; line-height: 1.8; color: #333;">
                <strong>${orderData.shipping.name}</strong><br>
                ${orderData.shipping.address}<br>
                ${orderData.shipping.city}, ${orderData.shipping.state} ${orderData.shipping.pincode || ''}<br>
                Phone: ${orderData.shipping.phone}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 20px; background-color: #000; color: #ffc107; text-align: center;">
              <p style="margin: 0 0 15px 0; font-size: 16px; font-weight: bold;"><span style="color: #ffc107;">WING</span> HOBBIES</p>
              <p style="margin: 0; font-size: 11px; color: #999;">
                © 2024 Wing Hobbies. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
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
