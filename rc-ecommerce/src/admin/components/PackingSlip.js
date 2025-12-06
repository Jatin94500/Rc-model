import React, { useState, useEffect } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';

const PackingSlip = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'orders'), (snapshot) => {
      const data = snapshot.val() || {};
      const ordersList = Object.keys(data)
        .map(id => ({ id, ...data[id] }))
        .filter(o => o.status !== 'cancelled')
        .sort((a, b) => b.createdAt - a.createdAt);
      setOrders(ordersList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const printSlip = (type) => {
    const printWindow = window.open('', '_blank');
    const slipContent = type === 'merchant' ? getMerchantSlip() : getCustomerSlip();
    printWindow.document.write(slipContent);
    printWindow.document.close();
    printWindow.print();
  };

  const getMerchantSlip = () => {
    if (!selectedOrder) return '';
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Merchant Packing Slip - ${selectedOrder.orderId}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; }
          .slip { width: 4in; border: 2px solid #000; padding: 15px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; }
          .header h1 { font-size: 18px; margin-bottom: 5px; }
          .header p { font-size: 10px; }
          .section { margin-bottom: 10px; font-size: 11px; }
          .section-title { font-weight: bold; font-size: 12px; margin-bottom: 5px; border-bottom: 1px solid #000; }
          .item { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #ccc; }
          .total { font-weight: bold; font-size: 13px; margin-top: 10px; padding-top: 5px; border-top: 2px solid #000; }
          .barcode { text-align: center; margin: 10px 0; font-size: 24px; font-weight: bold; letter-spacing: 2px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="slip">
          <div class="header">
            <h1>WING HOBBIES</h1>
            <p>MERCHANT COPY - DO NOT SHIP</p>
            <p>Shop No. L.G.F.-5, Krishna Complex, Lucknow - 226006</p>
            <p>Tel: 7985079854 | Email: jatinpandeyh6@gmail.com</p>
          </div>
          
          <div class="barcode">*${selectedOrder.orderId}*</div>
          
          <div class="section">
            <div class="section-title">ORDER DETAILS</div>
            <div><strong>Order ID:</strong> ${selectedOrder.orderId}</div>
            <div><strong>Date:</strong> ${new Date(selectedOrder.createdAt).toLocaleDateString('en-IN')}</div>
            <div><strong>Payment:</strong> ${selectedOrder.paymentMethod === 'cod' ? 'COD' : 'PREPAID'}</div>
            <div><strong>Status:</strong> ${selectedOrder.status.toUpperCase()}</div>
          </div>

          <div class="section">
            <div class="section-title">SHIP TO</div>
            <div><strong>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.name || 'N/A'}</strong></div>
            <div>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.phone || 'N/A'}</div>
            <div>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.address || 'N/A'}</div>
            <div>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.city || ''}, ${(selectedOrder.shippingAddress || selectedOrder.shipping)?.state || ''} - ${(selectedOrder.shippingAddress || selectedOrder.shipping)?.pincode || ''}</div>
          </div>

          <div class="section">
            <div class="section-title">ITEMS (${selectedOrder.items?.length || 0})</div>
            ${selectedOrder.items?.map(item => `
              <div class="item">
                <div style="flex: 1;">
                  <div><strong>${item.name}</strong></div>
                  <div style="font-size: 9px;">SKU: ${item.id}</div>
                </div>
                <div style="text-align: right;">
                  <div>Qty: ${item.quantity}</div>
                  <div>₹${item.price}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="section">
            <div class="section-title">PAYMENT SUMMARY</div>
            <div style="display: flex; justify-content: space-between;"><span>Subtotal:</span><span>₹${selectedOrder.summary?.subtotal || 0}</span></div>
            <div style="display: flex; justify-content: space-between;"><span>Shipping:</span><span>₹${selectedOrder.summary?.shipping || 0}</span></div>
            <div style="display: flex; justify-content: space-between;"><span>Tax:</span><span>₹${selectedOrder.summary?.tax || 0}</span></div>
            ${selectedOrder.summary?.discount ? `<div style="display: flex; justify-content: space-between;"><span>Discount:</span><span>-₹${selectedOrder.summary.discount}</span></div>` : ''}
            <div class="total" style="display: flex; justify-content: space-between;">
              <span>TOTAL:</span>
              <span>₹${selectedOrder.summary?.total || 0}</span>
            </div>
            ${selectedOrder.paymentMethod === 'cod' ? `<div style="margin-top: 5px; padding: 5px; background: #fff3cd; text-align: center; font-weight: bold;">COLLECT: ₹${selectedOrder.summary?.total || 0}</div>` : ''}
          </div>

          <div class="section" style="margin-top: 15px; padding-top: 10px; border-top: 1px solid #000;">
            <div style="font-size: 9px; text-align: center;">
              <p>This is a computer generated slip. No signature required.</p>
              <p>For queries: 7985079854 | jatinpandeyh6@gmail.com</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const getCustomerSlip = () => {
    if (!selectedOrder) return '';
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Delivery Slip - ${selectedOrder.orderId}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; }
          .slip { width: 4in; border: 2px solid #000; padding: 15px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; background: #ffc107; padding: 10px; }
          .header h1 { font-size: 18px; margin-bottom: 5px; }
          .header p { font-size: 10px; }
          .section { margin-bottom: 10px; font-size: 11px; }
          .section-title { font-weight: bold; font-size: 12px; margin-bottom: 5px; border-bottom: 1px solid #000; }
          .item { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #ccc; }
          .total { font-weight: bold; font-size: 13px; margin-top: 10px; padding-top: 5px; border-top: 2px solid #000; }
          .barcode { text-align: center; margin: 10px 0; font-size: 24px; font-weight: bold; letter-spacing: 2px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="slip">
          <div class="header">
            <h1>WING HOBBIES</h1>
            <p>CUSTOMER COPY</p>
            <p>Shop No. L.G.F.-5, Krishna Complex, Lucknow - 226006</p>
            <p>Tel: 7985079854 | Email: jatinpandeyh6@gmail.com</p>
          </div>
          
          <div class="barcode">*${selectedOrder.orderId}*</div>
          
          <div class="section">
            <div class="section-title">ORDER DETAILS</div>
            <div><strong>Order ID:</strong> ${selectedOrder.orderId}</div>
            <div><strong>Date:</strong> ${new Date(selectedOrder.createdAt).toLocaleDateString('en-IN')}</div>
            <div><strong>Payment:</strong> ${selectedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Prepaid'}</div>
          </div>

          <div class="section">
            <div class="section-title">DELIVERED TO</div>
            <div><strong>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.name || 'N/A'}</strong></div>
            <div>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.phone || 'N/A'}</div>
            <div>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.address || 'N/A'}</div>
            <div>${(selectedOrder.shippingAddress || selectedOrder.shipping)?.city || ''}, ${(selectedOrder.shippingAddress || selectedOrder.shipping)?.state || ''} - ${(selectedOrder.shippingAddress || selectedOrder.shipping)?.pincode || ''}</div>
          </div>

          <div class="section">
            <div class="section-title">ITEMS ORDERED (${selectedOrder.items?.length || 0})</div>
            ${selectedOrder.items?.map(item => `
              <div class="item">
                <div style="flex: 1;">
                  <div><strong>${item.name}</strong></div>
                </div>
                <div style="text-align: right;">
                  <div>Qty: ${item.quantity}</div>
                  <div>₹${item.price}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="section">
            <div class="section-title">PAYMENT SUMMARY</div>
            <div style="display: flex; justify-content: space-between;"><span>Subtotal:</span><span>₹${selectedOrder.summary?.subtotal || 0}</span></div>
            <div style="display: flex; justify-content: space-between;"><span>Shipping:</span><span>₹${selectedOrder.summary?.shipping || 0}</span></div>
            <div style="display: flex; justify-content: space-between;"><span>Tax:</span><span>₹${selectedOrder.summary?.tax || 0}</span></div>
            ${selectedOrder.summary?.discount ? `<div style="display: flex; justify-content: space-between;"><span>Discount:</span><span>-₹${selectedOrder.summary.discount}</span></div>` : ''}
            <div class="total" style="display: flex; justify-content: space-between;">
              <span>TOTAL PAID:</span>
              <span>₹${selectedOrder.summary?.total || 0}</span>
            </div>
          </div>

          <div class="section" style="margin-top: 15px; padding: 10px; background: #f8f9fa; border: 1px dashed #000;">
            <div style="font-size: 10px; text-align: center;">
              <p><strong>Thank you for shopping with Wing Hobbies!</strong></p>
              <p>For support: 7985079854 | jatinpandeyh6@gmail.com</p>
              <p style="margin-top: 5px;">Visit: winghobbies.com</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>;
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-header bg-warning">
              <h5 className="mb-0"><i className="fas fa-box me-2"></i>Select Order</h5>
            </div>
            <div className="card-body" style={{maxHeight: '600px', overflowY: 'auto'}}>
              {orders.map(order => (
                <div 
                  key={order.id} 
                  className={`p-3 mb-2 border rounded cursor-pointer ${selectedOrder?.id === order.id ? 'bg-warning' : 'bg-light'}`}
                  onClick={() => setSelectedOrder(order)}
                  style={{cursor: 'pointer'}}
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>#{order.orderId}</strong>
                      <div className="small text-muted">{new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                      <div className="small">{order.shippingAddress?.name}</div>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold">₹{order.summary?.total}</div>
                      <span className={`badge bg-${order.status === 'delivered' ? 'success' : 'primary'}`}>{order.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-8">
          {selectedOrder ? (
            <div className="card shadow-sm">
              <div className="card-header bg-dark text-white">
                <h5 className="mb-0"><i className="fas fa-print me-2"></i>Packing Slips - Order #{selectedOrder.orderId}</h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="card border-warning">
                      <div className="card-body text-center">
                        <i className="fas fa-store text-warning" style={{fontSize: '3rem'}}></i>
                        <h5 className="mt-3">Merchant Copy</h5>
                        <p className="text-muted small">For warehouse/packing use. Contains full order details and SKUs.</p>
                        <button className="btn btn-warning btn-lg w-100" onClick={() => printSlip('merchant')}>
                          <i className="fas fa-print me-2"></i>Print Merchant Slip
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="card border-success">
                      <div className="card-body text-center">
                        <i className="fas fa-user text-success" style={{fontSize: '3rem'}}></i>
                        <h5 className="mt-3">Customer Copy</h5>
                        <p className="text-muted small">To be placed inside the package. Customer-friendly format.</p>
                        <button className="btn btn-success btn-lg w-100" onClick={() => printSlip('customer')}>
                          <i className="fas fa-print me-2"></i>Print Customer Slip
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="alert alert-info mt-4">
                  <h6><i className="fas fa-info-circle me-2"></i>Printing Instructions:</h6>
                  <ul className="mb-0 small">
                    <li>Use 4" x 6" thermal labels or A4 paper</li>
                    <li>Merchant copy: Keep for records and packing verification</li>
                    <li>Customer copy: Place inside the package before sealing</li>
                    <li>Both slips include barcode for easy scanning</li>
                  </ul>
                </div>

                <div className="card mt-3">
                  <div className="card-header bg-light">
                    <strong>Order Summary</strong>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <p><strong>Customer:</strong> {selectedOrder.shippingAddress?.name}</p>
                        <p><strong>Phone:</strong> {selectedOrder.shippingAddress?.phone}</p>
                        <p><strong>Payment:</strong> {selectedOrder.paymentMethod === 'cod' ? 'COD' : 'Prepaid'}</p>
                      </div>
                      <div className="col-md-6">
                        <p><strong>Items:</strong> {selectedOrder.items?.length}</p>
                        <p><strong>Total:</strong> ₹{selectedOrder.summary?.total}</p>
                        <p><strong>Status:</strong> <span className="badge bg-primary">{selectedOrder.status}</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="card-body text-center py-5">
                <i className="fas fa-hand-pointer text-muted" style={{fontSize: '4rem'}}></i>
                <h5 className="mt-3 text-muted">Select an order to generate packing slips</h5>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PackingSlip;
