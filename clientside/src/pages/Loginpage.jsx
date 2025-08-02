import React, { useState } from 'react';
import '../css/loginpage.scss';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import '../css/toastify.css';
import { FaUserShield } from 'react-icons/fa'; // Import the admin icon

const Loginpage = () => {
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
      const res = await axios.post(
        'http://localhost:3001/api/login',
        { email: form.email, password: form.password },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (res.status === 200) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        localStorage.setItem('userEmail', res.data.user.email.trim().toLowerCase());
        localStorage.setItem('role', res.data.user.role);
        toast.success('Successfully logged in!');
        navigate('/main');
      }
    } catch (error) {
      const msg = error.response?.data?.message || '❌ Login failed. Please try again.';
      setError(msg);
      toast.error(msg);
      console.error('Login error:', error);
    }
  };

  const handleRegister = () => {
    navigate('/register');
  };

  const handleForgot = () => {
    navigate('/forgot');
  };

  const handleAdminLogin = () => {
    navigate('/adminlogin');
  };

  return (
    <div className="login--wrapper">
      <div className="login--card">
        <div className="admin-icon-container" onClick={handleAdminLogin}>
          <FaUserShield className="admin-icon" title="Admin Login" />
        </div>
        <h1 className="login--title">Welcome Back</h1>
        <p className="login--subtitle">Please sign in to your account</p>
        <form onSubmit={handleSubmit} className="login--form">
          {error && <div className="error-msg">{error}</div>}
          <div className="form--group">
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

          <div className="form--group">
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
            <button type="button" className="llink--btn" onClick={handleForgot}>
              Forgot password?
            </button>
            <button type="button" className="link--btn" onClick={handleRegister}>
              Create account
            </button>
          </div>

          <button type="submit" className="login--btn">Login</button>
        </form>
      </div>
    </div>
  );
};

export default Loginpage;