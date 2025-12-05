import { CURRENCY, ORDER_STATUS, PAYMENT_STATUS } from './constants';
import { getOrderId, getOrderDisplayId, isValidId } from './idHelper';
import { formatOrderData } from './apiHelper';

export const generateInvoice = (order) => {
  // Format order data consistently
  const formattedOrder = formatOrderData(order);
  const orderId = getOrderDisplayId(formattedOrder);
  const orderIdForDisplay = orderId || 'N/A';
  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice - ${order.orderId || order.id || 'Order'}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; background: #f5f5f5; }
        .invoice { max-width: 800px; margin: 0 auto; background: white; padding: 40px; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 3px solid #ffc107; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #333; font-size: 32px; margin-bottom: 5px; }
        .header .tagline { color: #666; font-size: 14px; }
        .invoice-title { background: #ffc107; color: #000; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; margin-bottom: 30px; }
        .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .info-box { flex: 1; }
        .info-box h3 { color: #333; font-size: 14px; margin-bottom: 10px; text-transform: uppercase; border-bottom: 2px solid #ffc107; padding-bottom: 5px; }
        .info-box p { color: #666; font-size: 13px; line-height: 1.6; margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        thead { background: #ffc107; }
        th { padding: 12px; text-align: left; font-weight: 600; color: #000; }
        td { padding: 12px; border-bottom: 1px solid #e0e0e0; color: #333; }
        tbody tr:hover { background: #f9f9f9; }
        .totals { margin-top: 30px; text-align: right; }
        .totals table { width: 300px; margin-left: auto; }
        .totals td { border: none; padding: 8px; }
        .totals .label { font-weight: 600; color: #666; }
        .totals .amount { font-weight: 600; color: #333; }
        .total-row { background: #ffc107; font-size: 18px; }
        .total-row td { color: #000; font-weight: 700; padding: 15px 12px; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e0e0e0; text-align: center; color: #999; font-size: 12px; }
        .notes { background: #fff9e6; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
        .notes h4 { color: #333; margin-bottom: 8px; }
        .notes p { color: #666; font-size: 13px; line-height: 1.6; }
        @media print {
          body { background: white; padding: 0; }
          .invoice { box-shadow: none; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="header">
          <h1>Wing Hobbies</h1>
          <p class="tagline">Your RC Adventure Starts Here</p>
        </div>
        <div class="invoice-title">INVOICE</div>
        <div class="info-section">
          <div class="info-box">
            <h3>Invoice Details</h3>
            <p><strong>Invoice No:</strong> ${order.orderId || order.id || orderIdForDisplay}</p>
            <p><strong>Date:</strong> ${new Date(formattedOrder.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            <p><strong>Payment Method:</strong> ${formattedOrder.payment?.method?.toUpperCase() || 'N/A'}</p>
            <p><strong>Status:</strong> ${formattedOrder.status?.toUpperCase() || ORDER_STATUS.PENDING.toUpperCase()}</p>
          </div>
          <div class="info-box">
            <h3>Bill To</h3>
            <p><strong>${formattedOrder.shipping?.name || 'N/A'}</strong></p>
            <p>${formattedOrder.shipping?.address || ''}</p>
            <p>${formattedOrder.shipping?.city || ''}, ${formattedOrder.shipping?.state || ''} ${formattedOrder.shipping?.zipCode || ''}</p>
            <p>Phone: ${formattedOrder.shipping?.phone || 'N/A'}</p>
            <p>Email: ${formattedOrder.shipping?.email || 'N/A'}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 50%;">Item Description</th>
              <th style="width: 15%; text-align: center;">Quantity</th>
              <th style="width: 17.5%; text-align: right;">Unit Price</th>
              <th style="width: 17.5%; text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${formattedOrder.items?.map(item => `
              <tr>
                <td><strong>${item.name || 'Product'}</strong>${item.category ? `<br><small style="color: #999;">${item.category}</small>` : ''}</td>
                <td style="text-align: center;">${item.quantity || 1}</td>
                <td style="text-align: right;">${CURRENCY.SYMBOL}${(item.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td style="text-align: right;"><strong>${CURRENCY.SYMBOL}${((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></td>
              </tr>
            `).join('') || '<tr><td colspan="4" style="text-align: center; color: #999;">No items</td></tr>'}
          </tbody>
        </table>
        <div class="totals">
          <table>
            <tr>
              <td class="label">Subtotal:</td>
              <td class="amount">${CURRENCY.SYMBOL}${(formattedOrder.summary?.subtotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
            <tr>
              <td class="label">Shipping:</td>
              <td class="amount">${formattedOrder.summary?.shipping === 0 ? '<span style="color: #4caf50; font-weight: 700;">FREE</span>' : CURRENCY.SYMBOL + (formattedOrder.summary?.shipping || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
            ${formattedOrder.summary?.tax > 0 ? `<tr><td class="label">Tax (GST 18%):</td><td class="amount">${CURRENCY.SYMBOL}${formattedOrder.summary.tax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>` : ''}
            ${formattedOrder.summary?.discount > 0 ? `<tr><td class="label" style="color: #4caf50;">Discount${formattedOrder.couponCode ? ` (${formattedOrder.couponCode})` : ''}:</td><td class="amount" style="color: #4caf50;">-${CURRENCY.SYMBOL}${formattedOrder.summary.discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>` : ''}
            <tr class="total-row">
              <td>TOTAL:</td>
              <td>${CURRENCY.SYMBOL}${(formattedOrder.summary?.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
          </table>
        </div>
        <div class="notes">
          <h4>Payment Information</h4>
          <p>Payment Method: <strong>${formattedOrder.payment?.method === 'cod' ? 'Cash on Delivery (COD)' : 'Razorpay (Online Payment)'}</strong></p>
          ${formattedOrder.payment?.razorpayOrderId ? `<p>Razorpay Order ID: <strong>${formattedOrder.payment.razorpayOrderId}</strong></p>` : ''}
          ${formattedOrder.payment?.razorpayPaymentId ? `<p>Razorpay Payment ID: <strong>${formattedOrder.payment.razorpayPaymentId}</strong></p>` : ''}
          ${formattedOrder.payment?.transactionId ? `<p>Transaction ID: <strong>${formattedOrder.payment.transactionId}</strong></p>` : ''}
          <p>Payment Status: <strong>${formattedOrder.payment?.razorpayPaymentId ? 'PAID' : (formattedOrder.payment?.status?.toUpperCase() || 'PENDING')}</strong></p>
        </div>
        ${formattedOrder.fulfillment?.trackingNumber ? `<div class="notes"><h4>Shipping Information</h4><p>Tracking Number: <strong>${formattedOrder.fulfillment.trackingNumber}</strong></p>${formattedOrder.shipping?.estimatedDelivery ? `<p>Estimated Delivery: <strong>${new Date(formattedOrder.shipping.estimatedDelivery).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></p>` : ''}</div>` : ''}
        <div class="notes">
          <h4>Terms & Conditions</h4>
          <p>• All sales are final unless the product is defective or damaged.</p>
          <p>• Returns must be initiated within 7 days of delivery.</p>
          <p>• For support, contact us at support@winghobbies.com</p>
        </div>
        <div class="footer">
          <p><strong>Wing Hobbies</strong> | RC Models & Accessories</p>
          <p>Email: winghobbies.lko@gmail.com | Phone: +91-XXXXXXXXXX</p>
          <p style="margin-top: 10px;">Thank you for your business!</p>
          <p style="margin-top: 15px; font-size: 11px;">This is a computer-generated invoice and does not require a signature.</p>
        </div>
        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="background: #ffc107; color: #000; border: none; padding: 12px 30px; font-size: 16px; font-weight: 600; border-radius: 5px; cursor: pointer;">Print Invoice</button>
        </div>
      </div>
    </body>
    </html>
  `;
  return invoiceHTML;
};

export const downloadInvoice = (order) => {
  const invoiceHTML = generateInvoice(order);
  const orderId = getOrderDisplayId(order) || 'invoice';
  const blob = new Blob([invoiceHTML], { type: 'text/html' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Invoice_${orderId}_${new Date().toISOString().split('T')[0]}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const viewInvoice = (order) => {
  const invoiceHTML = generateInvoice(order);
  const blob = new Blob([invoiceHTML], { type: 'text/html' });
  const url = window.URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};

export const printInvoice = (order) => {
  const invoiceHTML = generateInvoice(order);
  const printWindow = window.open('', '_blank');
  printWindow.document.write(invoiceHTML);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
};

// Generate PDF invoice (requires html2pdf library)
export const generatePDFInvoice = async (order) => {
  try {
    const { default: html2pdf } = await import('html2pdf.js');
    const invoiceHTML = generateInvoice(order);
    const orderId = getOrderDisplayId(order) || 'invoice';
    
    const options = {
      margin: 0.5,
      filename: `Invoice_${orderId}_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    
    return html2pdf().set(options).from(invoiceHTML).save();
  } catch (error) {
    console.error('PDF generation failed:', error);
    throw new Error('PDF generation not available');
  }
};

export default {
  generateInvoice,
  downloadInvoice,
  viewInvoice,
  printInvoice,
  generatePDFInvoice
};
