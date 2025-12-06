import React from 'react';

const ContactUs = () => {
  return (
    <>
      <div className="container py-5" style={{marginTop: '80px', minHeight: '60vh'}}>
        <h1 className="mb-4">Contact Us</h1>
        
        <div className="alert alert-warning mb-4">
          <h5 className="mb-3">You may contact us using the information below:</h5>
          <p className="mb-2"><strong>Merchant Legal Entity Name:</strong> WING HOBBIES</p>
          <p className="mb-2"><strong>Registered Address:</strong> Shop No. L.G.F.-5, Krishna Complex, Chand Ganj Garden, Near Raidas Rly Crossing, Aliganj, Lucknow, Uttar Pradesh - 226006</p>
          <p className="mb-2"><strong>Operational Address:</strong> Shop No. L.G.F.-5, Krishna Complex, Chand Ganj Garden, Near Raidas Rly Crossing, Aliganj, Lucknow, Uttar Pradesh - 226006</p>
          <p className="mb-2"><strong>Telephone No:</strong> 7985079854</p>
          <p className="mb-0"><strong>E-Mail ID:</strong> jatinpandeyh6@gmail.com</p>
        </div>
        
        <div className="row">
          <div className="col-md-6 mb-4">
            <h4>Get in Touch</h4>
            <p className="text-muted">We'd love to hear from you. Please reach out with any questions or concerns.</p>
            
            <div className="mb-3">
              <h6><i className="fas fa-building text-warning me-2"></i>Merchant Legal Entity Name</h6>
              <p>WING HOBBIES</p>
            </div>
            
            <div className="mb-3">
              <h6><i className="fas fa-envelope text-warning me-2"></i>Email</h6>
              <p>jatinpandeyh6@gmail.com</p>
            </div>
            
            <div className="mb-3">
              <h6><i className="fas fa-phone text-warning me-2"></i>Telephone</h6>
              <p>7985079854</p>
            </div>
            
            <div className="mb-3">
              <h6><i className="fas fa-map-marker-alt text-warning me-2"></i>Registered Address</h6>
              <p>Shop No. L.G.F.-5, Krishna Complex<br/>Chand Ganj Garden, Near Raidas Rly Crossing<br/>Aliganj, Lucknow, Uttar Pradesh - 226006</p>
            </div>
            
            <div className="mb-3">
              <h6><i className="fas fa-map-marker-alt text-warning me-2"></i>Operational Address</h6>
              <p>Shop No. L.G.F.-5, Krishna Complex<br/>Chand Ganj Garden, Near Raidas Rly Crossing<br/>Aliganj, Lucknow, Uttar Pradesh - 226006</p>
            </div>
          </div>
          
          <div className="col-md-6">
            <h4>Business Hours</h4>
            <p className="text-muted">Monday - Saturday: 10:00 AM - 7:00 PM<br/>Sunday: Closed</p>
            
            <h4 className="mt-4">Customer Support</h4>
            <p className="text-muted">Our customer support team is available during business hours to assist you with orders, returns, and product inquiries.</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUs;
