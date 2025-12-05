import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { storage } from '../../utils/firebase';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';

const orderStatuses = {
  pending: { label: 'Pending', color: 'warning', icon: 'fa-clock' },
  processing: { label: 'Processing', color: 'info', icon: 'fa-cog' },
  shipped: { label: 'Shipped', color: 'primary', icon: 'fa-shipping-fast' },
  delivered: { label: 'Delivered', color: 'success', icon: 'fa-check-circle' },
  cancelled: { label: 'Cancelled', color: 'danger', icon: 'fa-times-circle' }
};

const Profile = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({ displayName: '', email: '', phone: '', photoURL: '' });
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ name: 'Home', street: '', city: '', state: '', pincode: '', phone: '', isDefault: false });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders') loadOrders();
    if (activeTab === 'wishlist') loadWishlist();
  }, [activeTab]);

  const loadProfile = async () => {
    try {
      const { getDatabase, ref, onValue } = await import('firebase/database');
      const db = getDatabase();
      const userRef = ref(db, `users/${user.uid}`);
      onValue(userRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          setProfile({ displayName: data.displayName || '', email: data.email || '', phone: data.phone || '', photoURL: data.photoURL || '' });
          setAddresses(data.addresses ? Object.keys(data.addresses).map(id => ({ id, ...data.addresses[id] })) : []);
        }
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadOrders = async () => {
    try {
      const { getDatabase, ref, onValue, query, orderByChild, equalTo } = await import('firebase/database');
      const db = getDatabase();
      const ordersRef = query(ref(db, 'orders'), orderByChild('userId'), equalTo(user.uid));
      onValue(ordersRef, (snapshot) => {
        const data = snapshot.val() || {};
        setOrders(Object.keys(data).map(id => ({ id, ...data[id] })));
      });
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const loadWishlist = async () => {
    try {
      const { getDatabase, ref, onValue } = await import('firebase/database');
      const db = getDatabase();
      const wishlistRef = ref(db, `wishlists/${user.uid}`);
      onValue(wishlistRef, (snapshot) => {
        const data = snapshot.val() || {};
        setWishlist(Object.keys(data).map(id => ({ id, ...data[id] })));
      });
    } catch (error) {
      console.error('Error loading wishlist:', error);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    try {
      const fileName = `users/${user.uid}/${Date.now()}_${file.name}`;
      const fileRef = storageRef(storage, fileName);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      await updateProfile({ photoURL: url });
      setMessage('Photo updated!');
    } catch (error) {
      setMessage('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    try {
      const { getDatabase, ref, update } = await import('firebase/database');
      const db = getDatabase();
      await update(ref(db, `users/${user.uid}`), updates);
      setMessage('Profile updated!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Update failed');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await updateProfile({ displayName: profile.displayName, phone: profile.phone });
    setLoading(false);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { getDatabase, ref, push } = await import('firebase/database');
      const db = getDatabase();
      await push(ref(db, `users/${user.uid}/addresses`), newAddress);
      setNewAddress({ name: 'Home', street: '', city: '', state: '', pincode: '', phone: '', isDefault: false });
      setShowAddressForm(false);
      setMessage('Address added!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to add address');
    }
  };

  const deleteAddress = async (addressId) => {
    try {
      const { getDatabase, ref, remove } = await import('firebase/database');
      const db = getDatabase();
      await remove(ref(db, `users/${user.uid}/addresses/${addressId}`));
      setMessage('Address deleted!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to delete');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="container py-5">
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm border-0" style={{ background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)' }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center">
                <img src={profile.photoURL || user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.displayName || user.displayName)}&background=000&color=ffc107`} alt="Profile" className="rounded-circle me-3" style={{ width: '80px', height: '80px', objectFit: 'cover', border: '3px solid white' }} />
                <div className="text-white">
                  <h3 className="fw-bold mb-1">{profile.displayName || user.displayName}</h3>
                  <p className="mb-0 opacity-75">{profile.email || user.email}</p>
                </div>
              </div>
            </div>
          </div>
          {message && <div className="alert alert-success mt-3">{message}</div>}
        </div>
      </div>

      <div className="row">
        <div className="col-md-3">
          <div className="card shadow-sm border-0 sticky-top" style={{ top: '80px' }}>
            <div className="list-group list-group-flush">
              {['profile', 'orders', 'addresses', 'wishlist'].map(tab => (
                <button key={tab} className={`list-group-item list-group-item-action border-0 ${activeTab === tab ? 'active bg-warning text-dark' : ''}`} onClick={() => setActiveTab(tab)}>
                  <i className={`fas fa-${tab === 'profile' ? 'user' : tab === 'orders' ? 'shopping-bag' : tab === 'addresses' ? 'map-marker-alt' : 'heart'} me-2`}></i>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
              <button className="list-group-item list-group-item-action border-0 text-danger" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt me-2"></i>Logout
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-9">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">

              {activeTab === 'profile' && (
                <div>
                  <h5 className="fw-bold mb-4">Profile Information</h5>
                  <form onSubmit={handleProfileSubmit}>
                    <div className="row g-3">
                      <div className="col-12 text-center mb-3">
                        <img src={profile.photoURL || user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.displayName || user.displayName)}`} alt="Profile" className="rounded-circle mb-2" style={{width: '120px', height: '120px', objectFit: 'cover'}} />
                        <div>
                          <input type="file" id="photoUpload" className="d-none" accept="image/*" onChange={handlePhotoUpload} />
                          <label htmlFor="photoUpload" className="btn btn-sm btn-warning">Change Photo</label>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Full Name</label>
                        <input type="text" className="form-control" value={profile.displayName} onChange={(e) => setProfile({...profile, displayName: e.target.value})} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Email</label>
                        <input type="email" className="form-control" value={profile.email || user.email} disabled />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Phone</label>
                        <input type="tel" className="form-control" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})} />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-warning mt-3" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
                  </form>
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0">Order History</h5>
                    <Link to="/orders" className="btn btn-warning btn-sm">
                      <i className="fas fa-list me-1"></i>View All Orders
                    </Link>
                  </div>

                  {orders.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="fas fa-box-open display-1 text-muted mb-3"></i>
                      <h4 className="text-muted">No orders found</h4>
                      <Link to="/products" className="btn btn-warning mt-3">Start Shopping</Link>
                    </div>
                  ) : (
                    orders.slice(0, 3).map(order => (
                      <div key={order.id} className="card border-0 shadow-sm mb-3">
                        <div className="card-body">
                          <div className="row align-items-center mb-3">
                            <div className="col-md-6">
                              <h6 className="fw-bold mb-1">Order #{order.orderId || order.id}</h6>
                              <small className="text-muted"><i className="fas fa-calendar me-1"></i>{new Date(order.createdAt?.toDate ? order.createdAt.toDate() : order.createdAt).toLocaleDateString()}</small>
                            </div>
                            <div className="col-md-6 text-md-end">
                              <span className={`badge bg-${orderStatuses[order.status]?.color || 'secondary'} px-3 py-2`}><i className={`fas ${orderStatuses[order.status]?.icon || 'fa-circle'} me-1`}></i>{orderStatuses[order.status]?.label || order.status}</span>
                            </div>
                          </div>
                          {order.items?.slice(0, 2).map((item, idx) => (
                            <div key={item.id || `${order.id}-${idx}`} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                              <img src={item.image || 'https://via.placeholder.com/80'} alt={item.name} className="rounded me-3" style={{width: '60px', height: '60px', objectFit: 'cover'}} />
                              <div className="flex-grow-1">
                                <h6 className="mb-1 small">{item.name}</h6>
                                <p className="text-muted mb-0 small">Qty: {item.quantity}</p>
                              </div>
                              <div className="text-end">
                                <h6 className="text-warning fw-bold mb-0 small">₹{(item.price * item.quantity).toLocaleString()}</h6>
                              </div>
                            </div>
                          ))}
                          {order.items?.length > 2 && (
                            <p className="text-muted small mb-3">+{order.items.length - 2} more items</p>
                          )}
                          <div className="row">
                            <div className="col-md-6">
                              <p className="mb-1 small"><strong>Payment:</strong> {order.payment?.method?.toUpperCase()}</p>
                            </div>
                            <div className="col-md-6 text-md-end">
                              <h6 className="fw-bold text-dark mb-2">Total: <span className="text-warning">₹{order.summary?.total?.toLocaleString()}</span></h6>
                              <Link to={`/order/${order.orderId || order.id}`} className="btn btn-warning btn-sm"><i className="fas fa-eye me-1"></i>View Details</Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'addresses' && (
                <div>
                  <h5 className="fw-bold mb-4">Saved Addresses</h5>
                  <button className="btn btn-warning mb-3" onClick={() => setShowAddressForm(!showAddressForm)}><i className="fas fa-plus me-2"></i>Add New Address</button>
                  {showAddressForm && (
                    <form onSubmit={handleAddAddress} className="card mb-3 p-3">
                      <div className="row g-2">
                        <div className="col-md-6"><input type="text" className="form-control" placeholder="Label" value={newAddress.name} onChange={(e) => setNewAddress({...newAddress, name: e.target.value})} required /></div>
                        <div className="col-md-6"><input type="text" className="form-control" placeholder="Street" value={newAddress.street} onChange={(e) => setNewAddress({...newAddress, street: e.target.value})} required /></div>
                        <div className="col-md-6"><input type="text" className="form-control" placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({...newAddress, city: e.target.value})} required /></div>
                        <div className="col-md-6"><input type="text" className="form-control" placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({...newAddress, state: e.target.value})} required /></div>
                        <div className="col-md-6"><input type="text" className="form-control" placeholder="Pincode" value={newAddress.pincode} onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})} required /></div>
                        <div className="col-md-6"><input type="tel" className="form-control" placeholder="Phone" value={newAddress.phone} onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})} required /></div>
                        <div className="col-12"><button type="submit" className="btn btn-warning btn-sm">Save Address</button></div>
                      </div>
                    </form>
                  )}
                  {addresses.length > 0 ? addresses.map((address, index) => (
                    <div key={address.id || index} className="card mb-3">
                      <div className="card-body">
                        <div className="d-flex justify-content-between">
                          <div>
                            <h6 className="fw-bold">{address.name}</h6>
                            <p className="mb-1 small">{address.street}, {address.city}, {address.state} {address.pincode}</p>
                            {address.phone && <small className="text-muted">Phone: {address.phone}</small>}
                          </div>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteAddress(address.id)}><i className="fas fa-trash"></i></button>
                        </div>
                      </div>
                    </div>
                  )) : <div className="text-center py-4"><p className="text-muted">No addresses saved</p></div>}
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div>
                  <h5 className="fw-bold mb-4">My Wishlist</h5>
                  {wishlist.length === 0 ? (
                    <div className="text-center py-5"><p className="text-muted">No items in wishlist</p><Link to="/products" className="btn btn-warning mt-3">Continue Shopping</Link></div>
                  ) : (
                    <div className="row g-3">
                      {wishlist.map(item => (
                        <div key={item.id} className="col-md-6">
                          <div className="card h-100">
                            <div className="card-body">
                              <h6 className="card-title">{item.productName}</h6>
                              <Link to="/products" className="btn btn-warning btn-sm w-100">View Products</Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}



            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
