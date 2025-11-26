import React, { useState } from 'react';
import { getDatabase, ref, set } from 'firebase/database';
import { auth } from '../../utils/firebase';

const SetupAdmin = () => {
  const [uid, setUid] = useState('');
  const [message, setMessage] = useState('');

  const setupAdmin = async () => {
    if (!uid.trim()) {
      setMessage('Enter UID from console');
      return;
    }
    try {
      const db = getDatabase();
      await set(ref(db, `users/${uid}`), {
        email: 'admin@winghobbies.com',
        role: 'admin',
        name: 'Admin',
        createdAt: new Date().toISOString()
      });
      setMessage('Admin setup complete! Go back and login.');
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  return (
    <div className="p-4">
      <h3>Setup Admin</h3>
      <p>Check console for UID, paste it here:</p>
      <input type="text" className="form-control mb-2" value={uid} onChange={(e) => setUid(e.target.value)} placeholder="Paste UID" />
      <button className="btn btn-primary" onClick={setupAdmin}>Setup Admin</button>
      {message && <div className="alert alert-info mt-3">{message}</div>}
    </div>
  );
};

export default SetupAdmin;
