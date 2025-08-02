import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import '../css/registerpage.scss';
import '../css/toastify.css';

const Registerpage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        password: '',
        confirmpassword: '',
        role: ''
    });

    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.phone || !/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Valid 10-digit phone number required';
        if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Valid email required';
        if (!formData.password || formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (formData.password !== formData.confirmpassword) newErrors.confirmpassword = 'Passwords do not match';
        if (!formData.role) newErrors.role = 'Role is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the form errors');
            return;
        }

        try {
            const response = await axios.post('http://localhost:3001/api/addUser', formData, {
                headers: { 'Content-Type': 'application/json' }
            });

            if (response.data.msg === "Registration Successful") {
                toast.success("🎉 Registration Successful!");
                navigate('/login');
            } else {
                toast.warning(response.data.msg || "Unexpected server response");
            }
        } catch (error) {
            if (error.response) {
                const msg = error.response.data?.msg || error.response.statusText || "Registration failed";
                toast.error(`❌ ${msg}`);
            } else if (error.request) {
                toast.error("No server response. Please try again");
            } else {
                toast.error("Request setup error. Check connection");
            }
        }
    };

    const handleLogin = (e) => {
        e.preventDefault();
        navigate('/login');
    };

    return (
        <div className="auth-wrapper">
            <ToastContainer />
            <div className="auth-inner">
                <div className="auth-card">
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join us to explore our services</p>
                    
                    <form onSubmit={handleSubmit} className="auth-form">
                        {Object.keys(errors).length > 0 && (
                            <div className="error-message">
                                Please correct the highlighted fields
                            </div>
                        )}

                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                className={errors.name ? 'error' : ''}
                            />
                            {errors.name && <span className="input-error-text">{errors.name}</span>}
                        </div>

                        <div className="form-group">
                            <label>Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className={errors.role ? 'error' : ''}
                            >
                                <option value="" disabled>Select Role</option>
                                <option value="buyer">Buyer</option>
                                <option value="farmer">Farmer</option>
                            </select>
                            {errors.role && <span className="input-error-text">{errors.role}</span>}
                        </div>

                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="10-digit phone number"
                                value={formData.phone}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (/^\d{0,10}$/.test(value)) {
                                        handleChange(e);
                                    }
                                }}
                                className={errors.phone ? 'error' : ''}
                            />
                            {errors.phone && <span className="input-error-text">{errors.phone}</span>}
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                className={errors.email ? 'error' : ''}
                            />
                            {errors.email && <span className="input-error-text">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <div className="password-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="At least 6 characters"
                                    className={errors.password ? 'error' : ''}
                                />
                                <button 
                                    type="button" 
                                    className="toggle-password-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                            {errors.password && <span className="input-error-text">{errors.password}</span>}
                        </div>

                        <div className="form-group">
                            <label>Confirm Password</label>
                            <div className="password-wrapper">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmpassword"
                                    value={formData.confirmpassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    className={errors.confirmpassword ? 'error' : ''}
                                />
                                <button 
                                    type="button" 
                                    className="toggle-password-btn"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                            {errors.confirmpassword && <span className="input-error-text">{errors.confirmpassword}</span>}
                        </div>

                        <button type="submit" className="auth-button">
                            Register
                        </button>

                        <div className="bottom-login-link">
                            Already have an account?{' '}
                            <a href="/login" onClick={handleLogin}>
                                Log in
                            </a>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Registerpage;