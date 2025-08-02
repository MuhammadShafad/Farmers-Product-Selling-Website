import React, { useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import '../css/forgot.scss';
import '../css/toastify.css';

const Forgot = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        email: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { email, newPassword, confirmPassword } = form;

        if (!email || !newPassword || !confirmPassword) {
            toast.error("All fields are required.");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        try {
            const res = await axios.put("http://localhost:3001/api/forgotPassword", {
                email,
                newPassword
            });

            toast.success(res.data.msg || "Password updated successfully!");
            setForm({ email: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => navigate('/login'), 1000);
        } catch (error) {
            const msg = error.response?.data?.msg || "Error updating password. Please try again.";
            toast.error(msg);
        }
    };

    const handleBackToLogin = (e) => {
        e.preventDefault();
        navigate('/login');
    };

    return (
        <div className="auth-wrapper">
            <ToastContainer />
            <div className='auth-inner'>
                <div className="auth-card">
                    <h1 className="auth-title">Reset Password</h1>
                    <p className="auth-subtitle">Enter your email and new password</p>
                    
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>New Password</label>
                            <div className="password-wrapper">
                                <input
                                    type={showNewPassword ? 'text' : 'password'}
                                    name="newPassword"
                                    placeholder="Enter new password (min 6 characters)"
                                    value={form.newPassword}
                                    onChange={handleChange}
                                    required
                                />
                                <button 
                                    type="button" 
                                    className="toggle-password-btn"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                >
                                    {showNewPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Confirm Password</label>
                            <div className="password-wrapper">
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    placeholder="Confirm your new password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    required
                                />
                                <button 
                                    type="button" 
                                    className="toggle-password-btn"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="auth-button">
                            Reset Password
                        </button>

                        <div className="back-to-login-link">
                            Remembered your password?{' '}
                            <a href="/login" onClick={handleBackToLogin}>
                                Back to Login
                            </a>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Forgot;