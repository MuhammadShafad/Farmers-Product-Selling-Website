import React, { useState, useEffect } from 'react';
import '../css/editprofile.scss'; // Make sure this path is correct
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaSave } from 'react-icons/fa'; // Import the save icon

const Editprofile = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'buyer',
    });
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const navigate = useNavigate();

    const getAuthToken = () => localStorage.getItem('token');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = getAuthToken();
                // Updated API endpoint in case it changed, otherwise keep your original
                const response = await axios.get('http://localhost:3001/api/getUserData', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const { name, email, phone, role } = response.data.usr;
                setFormData({ name, email, phone, role });
            } catch (error) {
                setError('Failed to load user data');
            }
        };

        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            const token = getAuthToken();
            const response = await axios.put('http://localhost:3001/api/updateUserData', formData, {
                headers: { Authorization: `Bearer ${token}` }
            }
            );

            setSuccess('Profile updated successfully!');
            setTimeout(() => navigate('/profile'), 2000);
        } catch (error) {
            setError(error.response?.data?.msg || 'Update failed. Please try again.');
        }
    };

    return (
        <div className="form-container">
            <h2>Edit Your Profile</h2>
            {error && <p className="message error-message">{error}</p>}
            {success && <p className="message success-message">{success}</p>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="name">Name</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="phone">Phone</label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        pattern="[0-9]{10}"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="role">Role</label>
                    <select id="role" name="role" value={formData.role} onChange={handleChange}>
                        <option value="farmer">Farmer</option>
                        <option value="buyer">Buyer</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>

                <div className="button-group">
                    <button type="submit" className="submit-btn">
                        <FaSave className="button-icon" /> Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Editprofile;