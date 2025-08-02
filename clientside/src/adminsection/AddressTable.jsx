import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import axios from 'axios';
import './dashboard.scss';

const AddressesTable = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3001/api/admin/addresses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAddresses(response.data.addresses);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching addresses:', err);
      setError(err.response?.data?.message || 'Failed to fetch addresses');
      setLoading(false);
    }
  };

  const handleEditClick = (address) => {
    setEditingId(address._id);
    setEditData({
      name: address.name,
      phonenumber: address.phonenumber,
      housename: address.housename,
      district: address.district,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
      type: address.type
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveEdit = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3001/api/admin/addresses/${id}`, editData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAddresses(addresses.map(addr => 
        addr._id === id ? { ...addr, ...editData } : addr
      ));
      setEditingId(null);
      setSuccessMessage('Address updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error updating address:', err);
      setError(err.response?.data?.message || 'Failed to update address');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:3001/api/admin/addresses/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAddresses(addresses.filter(addr => addr._id !== id));
        setSuccessMessage('Address deleted successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        console.error('Error deleting address:', err);
        setError(err.response?.data?.message || 'Failed to delete address');
      }
    }
  };

  if (loading) return <div className="loading">Loading addresses...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="addresses-table">
        <div className="table-hheader">
        <h3>Company Management</h3>
        </div>
      {successMessage && <div className="success-message">{successMessage}</div>}
      
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Address</th>
            <th>City/District</th>
            <th>State/Country</th>
            <th>Pincode</th>
            <th>Type</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {addresses.length > 0 ? (
            addresses.map(address => (
              <tr key={address._id}>
                <td>{address.userID?.name || 'N/A'}</td>
                <td>
                  {editingId === address._id ? (
                    <input
                      type="text"
                      name="name"
                      value={editData.name}
                      onChange={handleEditChange}
                    />
                  ) : (
                    address.name
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <input
                      type="text"
                      name="phonenumber"
                      value={editData.phonenumber}
                      onChange={handleEditChange}
                    />
                  ) : (
                    address.phonenumber
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <input
                      type="text"
                      name="housename"
                      value={editData.housename}
                      onChange={handleEditChange}
                    />
                  ) : (
                    address.housename
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <>
                      <input
                        type="text"
                        name="city"
                        value={editData.city}
                        onChange={handleEditChange}
                        placeholder="City"
                      />
                      <input
                        type="text"
                        name="district"
                        value={editData.district}
                        onChange={handleEditChange}
                        placeholder="District"
                      />
                    </>
                  ) : (
                    `${address.city}, ${address.district}`
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <>
                      <input
                        type="text"
                        name="state"
                        value={editData.state}
                        onChange={handleEditChange}
                        placeholder="State"
                      />
                      <input
                        type="text"
                        name="country"
                        value={editData.country}
                        onChange={handleEditChange}
                        placeholder="Country"
                      />
                    </>
                  ) : (
                    `${address.state}, ${address.country}`
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <input
                      type="text"
                      name="pincode"
                      value={editData.pincode}
                      onChange={handleEditChange}
                    />
                  ) : (
                    address.pincode
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <select
                      name="type"
                      value={editData.type}
                      onChange={handleEditChange}
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                    </select>
                  ) : (
                    address.type
                  )}
                </td>
                <td>
                  {editingId === address._id ? (
                    <>
                      <button 
                        className="save-btn" 
                        onClick={() => handleSaveEdit(address._id)}
                      >
                        <FaSave />
                      </button>
                      <button 
                        className="cancel-btn" 
                        onClick={handleCancelEdit}
                      >
                        <FaTimes />
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        className="edit-btn" 
                        onClick={() => handleEditClick(address)}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="delete-btn" 
                        onClick={() => handleDelete(address._id)}
                      >
                        <FaTrash />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" className="no-data">No addresses found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AddressesTable;