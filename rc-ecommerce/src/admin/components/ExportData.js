import React, { useState } from 'react';
import * as XLSX from 'xlsx';

const ExportData = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const exportUsers = async () => {
    setLoading(true);
    try {
      const { getDatabase, ref, get } = await import('firebase/database');
      const db = getDatabase();
      const snapshot = await get(ref(db, 'users'));
      
      if (!snapshot.exists()) {
        setMessage('No users found');
        setLoading(false);
        return;
      }

      const data = snapshot.val();
      const users = Object.keys(data).map(id => ({
        'User ID': id,
        'Name': data[id].displayName || '',
        'Email': data[id].email || '',
        'Phone': data[id].phone || '',
        'Role': data[id].role || 'user',
        'Created At': data[id].createdAt ? new Date(data[id].createdAt).toLocaleDateString() : ''
      }));

      const ws = XLSX.utils.json_to_sheet(users);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Users');
      XLSX.writeFile(wb, `Users_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setMessage('Users exported successfully!');
    } catch (error) {
      setMessage('Export failed: ' + error.message);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const exportOrders = async () => {
    setLoading(true);
    try {
      const { getDatabase, ref, get } = await import('firebase/database');
      const db = getDatabase();
      const snapshot = await get(ref(db, 'orders'));
      
      if (!snapshot.exists()) {
        setMessage('No orders found');
        setLoading(false);
        return;
      }

      const data = snapshot.val();
      const orders = Object.keys(data).map(id => ({
        'Order ID': data[id].orderId || id,
        'Customer Name': data[id].shipping?.name || '',
        'Email': data[id].shipping?.email || '',
        'Phone': data[id].shipping?.phone || '',
        'Address': data[id].shipping?.address || '',
        'City': data[id].shipping?.city || '',
        'State': data[id].shipping?.state || '',
        'Pincode': data[id].shipping?.zipCode || '',
        'Payment Method': data[id].payment?.method || '',
        'Payment Status': data[id].payment?.status || '',
        'Order Status': data[id].status || 'pending',
        'Subtotal': data[id].summary?.subtotal || 0,
        'Shipping': data[id].summary?.shipping || 0,
        'Discount': data[id].summary?.discount || 0,
        'Total': data[id].summary?.total || 0,
        'Order Date': data[id].createdAt ? new Date(data[id].createdAt).toLocaleDateString() : ''
      }));

      const ws = XLSX.utils.json_to_sheet(orders);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Orders');
      XLSX.writeFile(wb, `Orders_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setMessage('Orders exported successfully!');
    } catch (error) {
      setMessage('Export failed: ' + error.message);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const exportProducts = async () => {
    setLoading(true);
    try {
      const { getDatabase, ref, get } = await import('firebase/database');
      const db = getDatabase();
      const snapshot = await get(ref(db, 'products'));
      
      if (!snapshot.exists()) {
        setMessage('No products found');
        setLoading(false);
        return;
      }

      const data = snapshot.val();
      const products = Object.keys(data).map(id => ({
        'Product ID': id,
        'Name': data[id].name || '',
        'Category': data[id].category || '',
        'Price': data[id].price || 0,
        'Original Price': data[id].originalPrice || 0,
        'Stock': data[id].stock || 0,
        'SKU': data[id].sku || '',
        'Brand': data[id].brand || '',
        'Rating': data[id].rating || 0,
        'Reviews': data[id].reviews || 0,
        'Featured': data[id].featured ? 'Yes' : 'No',
        'Status': data[id].status || 'active'
      }));

      const ws = XLSX.utils.json_to_sheet(products);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Products');
      XLSX.writeFile(wb, `Products_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setMessage('Products exported successfully!');
    } catch (error) {
      setMessage('Export failed: ' + error.message);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="container-fluid">
      <h2 className="fw-bold mb-4">Export Data to Excel</h2>
      
      {message && (
        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'}`}>
          {message}
        </div>
      )}

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body text-center">
              <i className="fas fa-users display-1 text-primary mb-3"></i>
              <h5 className="fw-bold">Export Users</h5>
              <p className="text-muted">Download all user data as Excel file</p>
              <button 
                className="btn btn-primary w-100" 
                onClick={exportUsers}
                disabled={loading}
              >
                {loading ? 'Exporting...' : 'Export Users'}
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body text-center">
              <i className="fas fa-shopping-bag display-1 text-success mb-3"></i>
              <h5 className="fw-bold">Export Orders</h5>
              <p className="text-muted">Download all order data as Excel file</p>
              <button 
                className="btn btn-success w-100" 
                onClick={exportOrders}
                disabled={loading}
              >
                {loading ? 'Exporting...' : 'Export Orders'}
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body text-center">
              <i className="fas fa-box display-1 text-warning mb-3"></i>
              <h5 className="fw-bold">Export Products</h5>
              <p className="text-muted">Download all product data as Excel file</p>
              <button 
                className="btn btn-warning w-100" 
                onClick={exportProducts}
                disabled={loading}
              >
                {loading ? 'Exporting...' : 'Export Products'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">Export Information</h5>
        </div>
        <div className="card-body">
          <ul>
            <li>Files are downloaded directly to your computer</li>
            <li>Excel format (.xlsx) compatible with Microsoft Excel and Google Sheets</li>
            <li>Filename includes current date for easy tracking</li>
            <li>All data is exported from Firebase Realtime Database</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ExportData;
