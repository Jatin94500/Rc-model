import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from '../../utils/firebase';
import toast from '../../utils/toast';

const OTPLogin = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (phoneNumber.length !== 10) {
      toast.error('Enter valid 10-digit phone number');
      return;
    }

    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier('recaptcha-container', { size: 'invisible' }, auth);
      }
      const result = await signInWithPhoneNumber(auth, `+91${phoneNumber}`, window.recaptchaVerifier);
      setConfirmationResult(result);
      setStep('otp');
      toast.success('OTP sent successfully');
    } catch (error) {
      console.error('Send OTP error:', error);
      toast.error(error.message || 'Failed to send OTP');
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!otp || otp.length !== 6) {
      toast.error('Enter valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await confirmationResult.confirm(otp);
      toast.success('Login successful!');
      navigate(redirect);
    } catch (error) {
      console.error('Verify OTP error:', error);
      toast.error('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div id="recaptcha-container"></div>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="card shadow-lg border-0" style={{borderRadius: '20px'}}>
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{
                      width: '80px',
                      height: '80px',
                      background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'
                    }}>
                    <i className="fas fa-mobile-alt text-white fs-1"></i>
                  </div>
                  <h3 className="fw-bold mb-2">
                    <span className="text-warning">Wing</span> Hobbies
                  </h3>
                  <p className="text-muted mb-0">Sign in with Phone</p>
                </div>

                {step === 'phone' ? (
                  <form onSubmit={handleSendOTP}>
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Phone Number</label>
                      <div className="input-group input-group-lg">
                        <span className="input-group-text bg-light border-end-0">+91</span>
                        <input
                          type="tel"
                          className="form-control border-start-0 ps-0"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="9876543210"
                          maxLength="10"
                          disabled={loading}
                          required
                          style={{fontSize: '1.1rem'}}
                        />
                      </div>
                      <small className="text-muted">We'll send you a verification code</small>
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-warning btn-lg w-100 fw-bold mb-3" 
                      disabled={loading || phoneNumber.length !== 10}
                      style={{borderRadius: '10px'}}
                    >
                      {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span>Sending...</>
                      ) : (
                        'Continue'
                      )}
                    </button>

                    <div className="text-center">
                      <button 
                        type="button"
                        className="btn btn-link text-decoration-none"
                        onClick={() => navigate('/login')}
                      >
                        <i className="fas fa-arrow-left me-2"></i>
                        Back to Email Login
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOTP}>
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Enter Verification Code</label>
                      <input
                        type="tel"
                        className="form-control form-control-lg text-center fw-bold"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        maxLength="6"
                        disabled={loading}
                        required
                        autoFocus
                        style={{fontSize: '1.5rem', letterSpacing: '0.5rem'}}
                      />
                      <small className="text-muted d-block mt-2">
                        Sent to +91{phoneNumber}
                        <button 
                          type="button" 
                          className="btn btn-link btn-sm p-0 ms-2 text-decoration-none"
                          onClick={() => { setStep('phone'); setOtp(''); }}
                        >
                          Change
                        </button>
                      </small>
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-warning btn-lg w-100 fw-bold mb-2" 
                      disabled={loading || otp.length !== 6}
                      style={{borderRadius: '10px'}}
                    >
                      {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span>Verifying...</>
                      ) : (
                        'Verify & Continue'
                      )}
                    </button>

                    <button 
                      type="button"
                      className="btn btn-outline-secondary w-100"
                      onClick={handleSendOTP}
                      disabled={loading}
                      style={{borderRadius: '10px'}}
                    >
                      Resend Code
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPLogin;
