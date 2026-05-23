import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import useAuthStore from '../store/authStore';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', { name, email, password });
      navigate('/verify-otp', { state: { email } });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-vh-100 bg-dark d-flex align-items-center justify-content-center pt-5">
      <div className="p-5 rounded shadow-lg w-100" style={{ maxWidth: '450px', backgroundColor: 'rgba(0,0,0,0.85)' }}>
        <h2 className="display-6 fw-bold mb-4 text-white">Sign Up</h2>
        {error && <div className="alert alert-danger p-2 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <input
            type="text"
            placeholder="Full Name"
            className="form-control bg-secondary text-white border-0 p-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            className="form-control bg-secondary text-white border-0 p-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="form-control bg-secondary text-white border-0 p-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-danger text-white fw-bold p-3 mt-3">
            Sign Up
          </button>
        </form>
        <div className="text-secondary mt-4 fs-5">
          Already have an account? <Link to="/login" className="text-white text-decoration-none">Sign in</Link>.
        </div>
      </div>
    </div>
  );
};

export default Register;
