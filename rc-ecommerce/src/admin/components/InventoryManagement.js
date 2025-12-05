import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../../utils/api';
import AlertModal from '../../user/components/AlertModal';

const InventoryManagement = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    lowStock: false,
    page: 1,
    limit: 20
  });

  useEffect(() => {
    fetchInventory();
  }, [filters]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const adminToken = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.lowStock) params.append('lowStock', 'true');
      
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/inventory?${params}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setInventory(data.data || []);
      } else {
        setAlert({ show: true, type: 'error', message: data.message || 'Failed to fetch inventory' });
      }
    } catch (error) {
      setAlert({ show: true, type: 'error', message: error.message || 'Failed to fetch inventory' });
    } finally {
      setLoading(false);
    }
  };

  const handleStockUpdate = async (productId, newQuantity, reason) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/inventory/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ quantity: newQuantity, reason })
      });
      const data = await response.json();
      
      if (data.success) {
        setAlert({ show: true, type: 'success', message: 'Stock updated successfully!' });
        fetchInventory();
        setShowUpdateModal(false);
      } else {
        setAlert({ show: true, type: 'error', message: data.message || 'Failed to update stock' });
      }
    } catch (error) {
      setAlert({ show: true, type: 'error', message: error.message || 'Failed to update stock' });
    }
  };

  const handleBulkUpdate = async (updates) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      await inventoryAPI.bulkUpdate(updates, adminToken);
      setAlert({ show: true, type: 'success', message: 'Bulk update completed!' });
      fetchInventory();
    } catch (error) {
      setAlert({ show: true, type: 'error', message: error.message || 'Failed to bulk update' });
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Inventory Management</h2>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-warning"
            onClick={() => setFilters(prev => ({ ...prev, lowStock: !prev.lowStock }))}
          >
            <i className="fas fa-exclamation-triangle me-1"></i>
            {filters.lowStock ? 'Show All' : 'Low Stock Only'}
          </button>
          <button className="btn btn-warning" onClick={fetchInventory}>
            <i className="fas fa-sync-alt me-1"></i>Refresh
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <select 
                className="form-select"
                value={filters.limit}
                onChange={(e) => setFilters(prev => ({ ...prev, limit: parseInt(e.target.value) }))}
              >
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Current Stock</th>
                  <th>Reserved</th>
                  <th>Available</th>
                  <th>Reorder Level</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="7" className="text-center py-4">Loading inventory...</td></tr>
                ) : inventory.length === 0 ? (
                  <tr><td colSpan="7" className="text-center py-4">No inventory data found</td></tr>
                ) : (
                  inventory.map((item) => {
                    const available = item.quantity - (item.reservedQuantity || 0);
                    const isLowStock = item.quantity <= item.reorderLevel;
                    
                    return (
                      <tr key={item._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img 
                              src={item.productInfo?.images?.[0] || '/assets/no-image.svg'}
                              alt={item.productInfo?.name}
                              className="rounded me-3"
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            />
                            <div>
                              <h6 className="mb-0">{item.productInfo?.name}</h6>
                              <small className="text-muted">{item.location}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`fw-bold ${isLowStock ? 'text-danger' : 'text-success'}`}>
                            {item.quantity}
                          </span>
                        </td>
                        <td>{item.reservedQuantity || 0}</td>
                        <td>
                          <span className={`fw-bold ${available <= 0 ? 'text-danger' : 'text-success'}`}>
                            {available}
                          </span>
                        </td>
                        <td>{item.reorderLevel}</td>
                        <td>
                          {isLowStock ? (
                            <span className="badge bg-danger">Low Stock</span>
                          ) : available <= 0 ? (
                            <span className="badge bg-danger">Out of Stock</span>
                          ) : (
                            <span className="badge bg-success">In Stock</span>
                          )}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => {
                              setSelectedItem(item);
                              setShowUpdateModal(true);
                            }}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-info"
                            onClick={() => {
                              // View movements history
                            }}
                          >
                            <i className="fas fa-history"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Update Stock Modal */}
      {showUpdateModal && selectedItem && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Update Stock - {selectedItem.productInfo?.name}</h5>
                <button className="btn-close" onClick={() => setShowUpdateModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target);
                  const quantity = parseInt(formData.get('quantity'));
                  const reason = formData.get('reason');
                  handleStockUpdate(selectedItem.product, quantity, reason);
                }}>
                  <div className="mb-3">
                    <label className="form-label">Current Stock</label>
                    <input type="text" className="form-control" value={selectedItem.quantity} disabled />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">New Quantity</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      name="quantity"
                      defaultValue={selectedItem.quantity}
                      min="0"
                      required 
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Reason</label>
                    <select className="form-select" name="reason" required>
                      <option value="">Select reason</option>
                      <option value="Stock Received">Stock Received</option>
                      <option value="Stock Adjustment">Stock Adjustment</option>
                      <option value="Damaged Items">Damaged Items</option>
                      <option value="Manual Count">Manual Count</option>
                      <option value="Return Processing">Return Processing</option>
                    </select>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-warning">Update Stock</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowUpdateModal(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <AlertModal 
        show={alert.show} 
        type={alert.type} 
        message={alert.message} 
        onClose={() => setAlert({ ...alert, show: false })} 
      />
    </div>
  );
};

export default InventoryManagement;