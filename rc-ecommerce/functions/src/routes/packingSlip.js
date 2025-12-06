const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

router.post('/generate', async (req, res) => {
  try {
    const { orderId, type } = req.body;

    if (!orderId || !type) {
      return res.status(400).json({ success: false, message: 'orderId and type required' });
    }

    const db = admin.database();
    const orderSnapshot = await db.ref(`orders/${orderId}`).once('value');
    
    if (!orderSnapshot.exists()) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = { id: orderId, ...orderSnapshot.val() };
    const html = type === 'merchant' ? getMerchantSlipHTML(order) : getCustomerSlipHTML(order);

    res.json({ 
      success: true, 
      data: { html, orderId: order.orderId }
    });

  } catch (error) {
    console.error('Error generating packing slip:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

function getMerchantSlipHTML(order) {
  const addr = order.shippingAddress || order.shipping || {};
  return `<!DOCTYPE html><html><head><title>Merchant Slip - ${order.orderId}</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:20px}.slip{width:4in;border:2px solid #000;padding:15px}.header{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:10px}.section{margin-bottom:10px;font-size:11px}.section-title{font-weight:bold;font-size:12px;margin-bottom:5px;border-bottom:1px solid #000}.barcode{text-align:center;margin:10px 0;font-size:24px;font-weight:bold}</style></head><body><div class="slip"><div class="header"><h1>WING HOBBIES</h1><p>MERCHANT COPY</p></div><div class="barcode">*${order.orderId}*</div><div class="section"><div class="section-title">ORDER</div><div>ID: ${order.orderId}</div><div>Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}</div><div>Payment: ${order.paymentMethod === 'cod' ? 'COD' : 'PREPAID'}</div></div><div class="section"><div class="section-title">SHIP TO</div><div>${addr.name || 'N/A'}</div><div>${addr.phone || 'N/A'}</div><div>${addr.address || 'N/A'}</div><div>${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}</div></div><div class="section"><div class="section-title">ITEMS</div>${order.items?.map(item => `<div style="border-bottom:1px dashed #ccc;padding:3px 0"><strong>${item.name}</strong> - Qty: ${item.quantity} - ₹${item.price}</div>`).join('')}</div><div class="section"><strong>TOTAL: ₹${order.summary?.total || 0}</strong></div></div></body></html>`;
}

function getCustomerSlipHTML(order) {
  const addr = order.shippingAddress || order.shipping || {};
  return `<!DOCTYPE html><html><head><title>Customer Slip - ${order.orderId}</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:20px}.slip{width:4in;border:2px solid #000;padding:15px}.header{text-align:center;background:#ffc107;padding:10px;margin-bottom:10px}.section{margin-bottom:10px;font-size:11px}.section-title{font-weight:bold;font-size:12px;margin-bottom:5px}.barcode{text-align:center;margin:10px 0;font-size:24px;font-weight:bold}</style></head><body><div class="slip"><div class="header"><h1>WING HOBBIES</h1><p>CUSTOMER COPY</p></div><div class="barcode">*${order.orderId}*</div><div class="section"><div class="section-title">ORDER</div><div>ID: ${order.orderId}</div><div>Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}</div></div><div class="section"><div class="section-title">DELIVERED TO</div><div>${addr.name || 'N/A'}</div><div>${addr.phone || 'N/A'}</div><div>${addr.address || 'N/A'}</div><div>${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}</div></div><div class="section"><div class="section-title">ITEMS</div>${order.items?.map(item => `<div style="padding:3px 0">${item.name} - Qty: ${item.quantity}</div>`).join('')}</div><div class="section"><strong>TOTAL: ₹${order.summary?.total || 0}</strong></div><div style="text-align:center;margin-top:10px;font-size:10px"><p>Thank you for shopping!</p></div></div></body></html>`;
}

module.exports = router;
