import React from 'react';
import QRCode from 'react-qr-code';

const OrderQRCode = ({ orderId, trackingUrl }) => {
  const qrValue = trackingUrl || `${window.location.origin}/track/${orderId}`;

  return (
    <div className="text-center p-3 bg-white rounded shadow-sm">
      <QRCode value={qrValue} size={150} />
      <p className="mt-2 mb-0 small text-muted">Scan to track order</p>
    </div>
  );
};

export default OrderQRCode;
