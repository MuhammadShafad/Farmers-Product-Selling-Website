import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../css/editcompany.scss';

const Editcompany = () => {
  const [company, setCompany] = useState({
    companyName: '',
    place: '',
    pincode: '',
    district: '',
    state: '',
    country: '',
    farmerID: '',
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await axios.get('http://localhost:3001/api/getCompany', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data.company;
        setCompany({
          ...data,
          farmerID: data._id,
        });
      } catch (err) {
        console.error('Failed to fetch company:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [token]);

  const handleChange = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put('http://localhost:3001/api/editCompany', company, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Company updated successfully!');
      navigate('/sellerPage');
    } catch (err) {
      console.error('Error updating company:', err);
      alert('Failed to update company.');
    }
  };

  if (loading) return <div>Loading company details...</div>;

  return (
    <div className='abcd'>
      <div className="edit-company-page">
        <h2>Edit Company Details</h2>
        <form onSubmit={handleSubmit} className="edit-company-form">
          <label>
            Company Name:
            <input
              type="text"
              name="companyName"
              value={company.companyName}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Place:
            <input
              type="text"
              name="place"
              value={company.place}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Pincode:
            <input
              type="text"
              name="pincode"
              value={company.pincode}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            District:
            <input
              type="text"
              name="district"
              value={company.district}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            State:
            <input
              type="text"
              name="state"
              value={company.state}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Country:
            <input
              type="text"
              name="country"
              value={company.country}
              onChange={handleChange}
              required
            />
          </label>
          <button type="submit">Update Company</button>
          <button type="button" onClick={() => navigate('/sellerPage')} className="cancel-button" style={{ backgroundColor: '#8B0000' }}>Cancel</button>

        </form>
      </div>
    </div>
  );
};

export default Editcompany;
