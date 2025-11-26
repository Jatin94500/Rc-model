import React, { useState } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../utils/firebase';
import { toast } from '../../utils/toast';

const TestFirebaseUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);

  const handleTestUpload = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      setUploading(true);
      try {
        console.log('Starting Firebase test upload:', file.name);
        const fileName = `test/${Date.now()}_${file.name}`;
        const storageRef = ref(storage, fileName);
        console.log('Uploading to:', fileName);
        
        await uploadBytes(storageRef, file);
        console.log('Upload complete, getting URL...');
        
        const url = await getDownloadURL(storageRef);
        console.log('Firebase URL:', url);
        
        onUploadSuccess(url);
        toast.success('Firebase upload works!');
      } catch (err) {
        console.error('Firebase error:', err.code, err.message);
        toast.error('Firebase error: ' + err.message);
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  return (
    <button 
      type="button" 
      className="btn btn-sm btn-info" 
      onClick={handleTestUpload}
      disabled={uploading}
    >
      {uploading ? 'Testing...' : 'Test Firebase Upload'}
    </button>
  );
};

export default TestFirebaseUpload;
