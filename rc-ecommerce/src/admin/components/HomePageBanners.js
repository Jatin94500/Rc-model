import React, { useState } from 'react';
import toast from '../../utils/toast';

const HomePageBanners = () => {
  const [uploading, setUploading] = useState({});

  const banners = [
    { id: 'designer', name: 'Designer Banner', file: 'designer.png' },
    { id: 'offer2', name: 'Offer Banner', file: 'offer2.png' },
    { id: 'shipping', name: 'Free Shipping Banner', file: 'shipping-banner.png' },
    { id: 'bundle', name: 'Bundle Deals Banner', file: 'bundle-deals.png' },
    { id: 'price', name: 'Price Drops Banner', file: 'price-drops.png' },
    { id: 'stock', name: 'Limited Stock Banner', file: 'limited-stock.png' }
  ];

  const handleUpload = async (bannerId, fileName) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      setUploading(prev => ({ ...prev, [bannerId]: true }));

      try {
        const { getStorage, ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
        const storage = getStorage();
        const storageRef = ref(storage, `banners/${fileName}`);
        
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        
        // Copy to public assets folder path
        const publicRef = ref(storage, `public/assets/${fileName}`);
        await uploadBytes(publicRef, file);
        
        toast.success(`${fileName} uploaded successfully!`);
      } catch (error) {
        console.error('Upload error:', error);
        toast.error('Failed to upload image');
      } finally {
        setUploading(prev => ({ ...prev, [bannerId]: false }));
      }
    };
    
    input.click();
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">
          <i className="fas fa-images text-warning me-2"></i>
          Home Page Banners
        </h2>
      </div>

      <div className="alert alert-info">
        <i className="fas fa-info-circle me-2"></i>
        Upload images for home page banners. Recommended size: 1920x600px for desktop banners.
      </div>

      <div className="row g-4">
        {banners.map(banner => (
          <div key={banner.id} className="col-md-6 col-lg-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <h5 className="fw-bold mb-3">{banner.name}</h5>
                <div className="mb-3 text-center bg-light rounded p-3">
                  <img 
                    src={`/assets/${banner.file}`} 
                    alt={banner.name}
                    className="img-fluid rounded"
                    style={{maxHeight: '150px', objectFit: 'contain'}}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x150?text=No+Image';
                    }}
                  />
                </div>
                <p className="text-muted small mb-3">
                  <i className="fas fa-file me-1"></i>
                  {banner.file}
                </p>
                <button 
                  className="btn btn-warning w-100 fw-bold"
                  onClick={() => handleUpload(banner.id, banner.file)}
                  disabled={uploading[banner.id]}
                >
                  {uploading[banner.id] ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-upload me-2"></i>
                      Upload Image
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card border-0 shadow-sm mt-4">
        <div className="card-body">
          <h5 className="fw-bold mb-3">
            <i className="fas fa-question-circle text-info me-2"></i>
            How to Use
          </h5>
          <ol className="mb-0">
            <li className="mb-2">Click "Upload Image" button for the banner you want to update</li>
            <li className="mb-2">Select an image file from your computer (PNG, JPG, or WEBP)</li>
            <li className="mb-2">Wait for the upload to complete</li>
            <li className="mb-2">The new banner will appear on the home page immediately</li>
            <li>Recommended dimensions: 1920x600px for best quality</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default HomePageBanners;
