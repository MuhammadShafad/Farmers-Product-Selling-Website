import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import '../css/toastify.css';
import './adminlogin.scss';

const Adminloginpage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('http://localhost:3001/api/admin/adminlogin',
        { email: form.email, password: form.password },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 5000 // Add timeout to prevent hanging
        }
      );

      console.log('Full response:', res); // Log the complete response

      if (res.data?.success) { // Check for success flag
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.data));

        // Add null checks for email and role
        if (res.data.data?.email) {
          localStorage.setItem('userEmail', res.data.data.email.trim().toLowerCase());
        }
        if (res.data.data?.role) {
          localStorage.setItem('role', res.data.data.role);
        }

        toast.success('Successfully logged in!');
        navigate('/dashboard');
      } else {
        throw new Error(res.data?.message || 'Login failed');
      }
    } catch (error) {
      let errorMessage = 'Login failed. Please try again.';

      if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Server is not responding.';
      } else if (error.response) {
        // Server responded with error status
        errorMessage = error.response.data?.message ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'No response from server. Check: \n' +
          '1. Is backend running?\n' +
          '2. Is CORS configured?\n' +
          '3. Check network connection';
      }

      console.error('Login error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        stack: error.stack
      });

      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleForgot = () => {
    navigate('/forgot');
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1 className="login-title">Admin Login</h1>
        <p className="login-subtitle">Please sign in to your account</p>
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-msg">{error}</div>}
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              className='loggggg'
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className='loggggg'
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
              />
              <span className="toggle-btn" onClick={togglePasswordVisibility}>
                {showPassword ? 'hide' : 'show'}
              </span>
            </div>
          </div>

          <div className="options">
            {/* <button type="button" className="llink-btn" onClick={handleForgot}>
                            Forgot password?
                        </button> */}
          </div>

          <button type="submit" className="login-btn">Login</button>
        </form>
      </div>
    </div>
  );
};

export default Adminloginpage;