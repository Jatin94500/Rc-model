import React from 'react';
import { WhatsappShareButton, FacebookShareButton, TwitterShareButton, WhatsappIcon, FacebookIcon, TwitterIcon } from 'react-share';

const ShareProduct = ({ product, url }) => {
  const shareUrl = url || window.location.href;
  const title = `Check out ${product.name} at Wing Hobbies!`;
  const description = `${product.name} - ₹${product.price}`;

  return (
    <div className="d-flex gap-2 align-items-center">
      <small className="text-muted">Share:</small>
      <WhatsappShareButton url={shareUrl} title={title}>
        <WhatsappIcon size={32} round />
      </WhatsappShareButton>
      <FacebookShareButton url={shareUrl} quote={description}>
        <FacebookIcon size={32} round />
      </FacebookShareButton>
      <TwitterShareButton url={shareUrl} title={title}>
        <TwitterIcon size={32} round />
      </TwitterShareButton>
    </div>
  );
};

export default ShareProduct;
