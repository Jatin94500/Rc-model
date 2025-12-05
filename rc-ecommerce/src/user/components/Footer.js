import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-dark text-white py-5 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <h5 className="fw-bold mb-3">
              <span className="text-warning">Wing</span> Hobbies
            </h5>
            <p className="text-light">
              Your trusted destination for premium RC models, drones, and accessories. 
              Quality guaranteed with expert support.
            </p>
            <div className="d-flex gap-3">
              <a href="#" className="text-white fs-5"><i className="fab fa-facebook"></i></a>
              <a href="#" className="text-white fs-5"><i className="fab fa-twitter"></i></a>
              <a href="#" className="text-white fs-5"><i className="fab fa-instagram"></i></a>
              <a href="#" className="text-white fs-5"><i className="fab fa-youtube"></i></a>
            </div>
          </div>
          
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3 text-warning">Shop</h6>
            <ul className="list-unstyled">
              <li><Link to="/category/planes" className="text-light text-decoration-none">RC Planes</Link></li>
              <li><Link to="/category/drones" className="text-light text-decoration-none">Drones</Link></li>
              <li><Link to="/category/cars" className="text-light text-decoration-none">RC Cars</Link></li>
              <li><Link to="/category/controllers" className="text-light text-decoration-none">Controllers</Link></li>
            </ul>
          </div>
          
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3 text-warning">Support</h6>
            <ul className="list-unstyled">
              <li><Link to="/faq" className="text-light text-decoration-none">FAQs</Link></li>
              <li><a href="https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/shipping" target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none">Shipping Policy</a></li>
              <li><a href="https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/refund" target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none">Cancellation &amp; Refunds</a></li>
              <li><Link to="/compare" className="text-light text-decoration-none">Compare Products</Link></li>
              <li><a href="https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/contact_us" target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none">Contact Us</a></li>
            </ul>
          </div>
          
          <div className="col-lg-4 col-md-6">
            <h6 className="fw-bold mb-3 text-warning">Newsletter</h6>
            <p className="text-light">Subscribe for exclusive deals and new arrivals</p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for subscribing!'); e.target.reset(); }}>
              <div className="input-group">
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="Enter your email"
                  required
                />
                <button className="btn btn-warning" type="submit">
                  Subscribe
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <hr className="my-4 border-secondary" />
        
        {/* 100% Original Guarantee */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="bg-warning text-dark rounded p-3 text-center">
              <div className="d-flex align-items-center justify-content-center gap-3">
                <div className="bg-dark text-warning rounded-circle d-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
                  <i className="fas fa-certificate fs-3"></i>
                </div>
                <div className="text-start">
                  <h5 className="fw-bold mb-1">100% ORIGINAL GUARANTEE</h5>
                  <p className="mb-0 small">All products at winghobbies.com are 100% authentic and original</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="row align-items-center">
          <div className="col-md-6">
            <p className="text-light mb-0">
              © 2025 Wing Hobbies. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <div className="d-flex justify-content-md-end gap-3">
              <a href="https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/privacy" target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none">Privacy Policy</a>
              <a href="https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/terms" target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none">Terms &amp; Conditions</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;