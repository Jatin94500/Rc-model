import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from '../../utils/firebase';
import toast from '../../utils/toast';

const MobileOTPLogin = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState('phone');
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const navigate = useNavigate();

  const handleSendOTP = async () => {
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

  const handleOTPChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }

    if (newOtp.every(digit => digit) && newOtp.join('').length === 6) {
      handleVerifyOTP(newOtp.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleVerifyOTP = async (otpValue) => {
    const otpString = otpValue || otp.join('');
    if (otpString.length !== 6) {
      toast.error('Enter complete OTP');
      return;
    }

    setLoading(true);
    try {
      await confirmationResult.confirm(otpString);
      toast.success('Login successful!');
      navigate('/');
    } catch (error) {
      console.error('Verify OTP error:', error);
      toast.error('Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0')?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div id="recaptcha-container"></div>
      <div className="p-3">
        <button className="btn btn-link text-white p-0" onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left fs-5"></i>
        </button>
      </div>

      <div className="flex-grow-1 d-flex align-items-center justify-content-center p-4">
        <div className="w-100" style={{maxWidth: '400px'}}>
          <div className="bg-white rounded-4 shadow-lg p-4">
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                style={{
                  width: '80px',
                  height: '80px',
                  background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'
                }}>
                <i className="fas fa-mobile-alt text-white fs-1"></i>
              </div>
              <h4 className="fw-bold mb-2">Phone Login</h4>
              <p className="text-muted small mb-0">
                {step === 'phone' ? 'Enter your phone number' : 'Enter the OTP sent to your phone'}
              </p>
            </div>

            {step === 'phone' ? (
              <>
                <div className="mb-4">
                  <label className="form-label fw-bold small">Phone Number</label>
                  <div className="input-group">
                    <span className="input-group-text">+91</span>
                    <input
                      type="tel"
                      className="form-control form-control-lg"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      maxLength="10"
                      disabled={loading}
                    />
                  </div>
                </div>

                <button 
                  className="btn btn-warning w-100 fw-bold py-3 rounded-3" 
                  onClick={handleSendOTP}
                  disabled={loading || phoneNumber.length !== 10}
                >
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Sending...</>
                  ) : (
                    'Send OTP'
                  )}
                </button>
              </>
            ) : (
              <>
                <div className="mb-3">
                  <div className="d-flex justify-content-between gap-2 mb-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-${index}`}
                        type="tel"
                        className="form-control form-control-lg text-center fw-bold"
                        style={{fontSize: '24px', aspectRatio: '1'}}
                        value={digit}
                        onChange={(e) => handleOTPChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        maxLength="1"
                        disabled={loading}
                      />
                    ))}
                  </div>
                  <div className="text-center">
                    <small className="text-muted">
                      Sent to +91{phoneNumber}
                      <button 
                        className="btn btn-link btn-sm p-0 ms-2"
                        onClick={() => { setStep('phone'); setOtp(['', '', '', '', '', '']); }}
                      >
                        Change
                      </button>
                    </small>
                  </div>
                </div>

                <button 
                  className="btn btn-warning w-100 fw-bold py-3 rounded-3 mb-2" 
                  onClick={() => handleVerifyOTP()}
                  disabled={loading || otp.some(d => !d)}
                >
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Verifying...</>
                  ) : (
                    'Verify OTP'
                  )}
                </button>

                <button 
                  className="btn btn-outline-secondary w-100 rounded-3"
                  onClick={handleSendOTP}
                  disabled={loading}
                >
                  Resend OTP
                </button>
              </>
            )}

            <div className="text-center mt-3">
              <button 
                className="btn btn-link text-warning p-0 small"
                onClick={() => navigate('/login')}
              >
                <i className="fas fa-envelope me-2"></i>
                Login with Email
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileOTPLogin;
