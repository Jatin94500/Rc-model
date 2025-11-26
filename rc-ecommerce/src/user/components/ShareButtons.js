import React, { useState } from 'react';
import Toast from './Toast';

const ShareButtons = ({ product, className = "" }) => {
  const handleShare = (platform) => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Check out ${product.name} at Wing Hobbies`);
    const title = encodeURIComponent(product.name);
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      telegram: `https://t.me/share/url?url=${url}&text=${text}`,
      email: `mailto:?subject=${title}&body=${text}%20${url}`
    };
    
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  const [toast, setToast] = useState({ show: false, type: 'success', message: '' });

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast({ show: true, type: 'success', message: 'Link copied to clipboard!' });
    } catch (err) {
      console.error('Failed to copy: ', err);
      setToast({ show: true, type: 'error', message: 'Failed to copy link' });
    }
  };

  return (
    <>
      <div className={`d-flex gap-2 ${className}`}>
      <button 
        className="btn btn-light btn-sm" 
        onClick={() => handleShare('facebook')}
        title="Share on Facebook"
      >
        <i className="fab fa-facebook text-primary"></i>
      </button>
      <button 
        className="btn btn-light btn-sm" 
        onClick={() => handleShare('twitter')}
        title="Share on Twitter"
      >
        <i className="fab fa-twitter text-info"></i>
      </button>
      <button 
        className="btn btn-light btn-sm" 
        onClick={() => handleShare('whatsapp')}
        title="Share on WhatsApp"
      >
        <i className="fab fa-whatsapp text-success"></i>
      </button>
      <button 
        className="btn btn-light btn-sm" 
        onClick={() => handleShare('linkedin')}
        title="Share on LinkedIn"
      >
        <i className="fab fa-linkedin text-primary"></i>
      </button>
      <button 
        className="btn btn-light btn-sm" 
        onClick={() => handleShare('telegram')}
        title="Share on Telegram"
      >
        <i className="fab fa-telegram text-info"></i>
      </button>
      <button 
        className="btn btn-light btn-sm" 
        onClick={() => handleShare('email')}
        title="Share via Email"
      >
        <i className="fas fa-envelope text-secondary"></i>
      </button>
      <button 
        className="btn btn-light btn-sm" 
        onClick={copyToClipboard}
        title="Copy Link"
      >
        <i className="fas fa-copy text-secondary"></i>
      </button>
      </div>
      <Toast 
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </>
  );
};

export default ShareButtons;