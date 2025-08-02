import React, { useState } from 'react';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa'; // Import the arrow left icon
import '../css/addcompany.scss';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Addcompany = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyName: '',
    place: '',
    pincode: '',
    district: '',
    state: '',
    country: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:3001/api/addCompany', formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      toast.success(res.data.message || "Company added successfully!");
      setTimeout(() => {
        navigate('/sellerPage');
      }, 100);
      setFormData({
        companyName: '',
        place: '',
        pincode: '',
        district: '',
        state: '',
        country: '',
      });
    } catch (error) {
      console.error("Error adding company:", error);
      toast.error(
        error.response?.data?.message || "Failed to add company. Please try again."
      );
    }
  };

  const handleBack = () => {
    navigate('/sellerPage');
  };

  return (
    <div className='authh-wrraper'>
      <div className="add-company-container">
        <div className="header-with-back">
          <h2>Add Company Details</h2>
          <button className="back-button" onClick={handleBack}>
            <FaArrowLeft className="back-icon" />
          </button>
        </div>
        <form className="add-company-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="companyName"
            placeholder="Company Name"
            value={formData.companyName}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="place"
            placeholder="Place"
            value={formData.place}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="pincode"
            placeholder="Pincode"
            value={formData.pincode}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="district"
            placeholder="District"
            value={formData.district}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="state"
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="country"
            placeholder="Country"
            value={formData.country}
            onChange={handleChange}
            required
          />
          <button type="submit">Add Company</button>
        </form>
      </div>
    </div>
  );
};

export default Addcompany;