import React, { useState } from 'react';
import toast from 'react-hot-toast';

const ShareButtons = ({ url, title, description, className = "" }) => {
  const shareUrl = url || window.location.href;
  const shareTitle = title || document.title;
  const shareText = description || shareTitle;
  
  const handleShare = (platform) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);
    const encodedTitle = encodeURIComponent(shareTitle);
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      email: `mailto:?subject=${encodedTitle}&body=${encodedText}%20${encodedUrl}`
    };
    
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!', {
        duration: 2000,
        position: 'bottom-center'
      });
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  return (
    <div className={`d-flex gap-2 flex-wrap ${className}`}>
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
  );
};

export default ShareButtons;