import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import useAuthStore from '../store/authStore';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.login);
  
  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/verify-otp', { email, otp });
      setAuth(data.user, data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    }
  };

  const handleResend = async () => {
    setError('');
    setMsg('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/resend-otp', { email });
      setMsg(data.message || 'OTP resent successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    }
  };

  if (!email) return null;

  return (
    <div className="min-vh-100 bg-dark d-flex align-items-center justify-content-center pt-5">
      <div className="p-5 rounded shadow-lg w-100" style={{ maxWidth: '450px', backgroundColor: 'rgba(0,0,0,0.85)' }}>
        <h2 className="display-6 fw-bold mb-4 text-white">Verify Email</h2>
        <p className="text-secondary mb-4">We sent a 6-digit verification code to {email}.</p>
        
        {error && <div className="alert alert-danger p-2 mb-4">{error}</div>}
        {msg && <div className="alert alert-success p-2 mb-4">{msg}</div>}
        
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <input
            type="text"
            placeholder="6-Digit OTP"
            className="form-control bg-secondary text-white border-0 p-3 text-center fs-4 letter-spacing-1"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength="6"
            required
          />
          <button type="submit" className="btn btn-danger text-white fw-bold p-3 mt-3">
            Verify Now
          </button>
        </form>
        <div className="text-secondary mt-4 fs-5 text-center">
          Didn't receive the code?{' '}
          <button onClick={handleResend} className="btn btn-link text-white text-decoration-none p-0 align-baseline">
            Resend
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
