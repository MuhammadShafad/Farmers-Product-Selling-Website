import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaSearch, FaCheck, FaTimes, FaBan, FaUndo } from 'react-icons/fa';
import { toast } from 'react-toastify';

const CompaniesTable = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCompany, setEditingCompany] = useState(null);
  const [banReason, setBanReason] = useState('');
  const [showBanReasons, setShowBanReasons] = useState(null);
  const [editFormData, setEditFormData] = useState({
    companyName: '',
    place: '',
    pincode: '',
    district: '',
    state: '',
    country: ''
  });

  const banReasons = [
    "Violation of terms of service",
    "Suspicious activity",
    "Fraudulent behavior",
    "Repeated policy violations",
    "Spamming",
    "Other (please specify)"
  ];

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3001/api/admin/companies', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });

        if (response.data.success) {
          setCompanies(response.data.companies);
        } else {
          throw new Error(response.data.message || 'Failed to fetch companies');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message);
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleEditClick = (company) => {
    setEditingCompany(company);
    setEditFormData({
      companyName: company.companyName,
      place: company.place,
      pincode: company.pincode,
      district: company.district,
      state: company.state,
      country: company.country
    });
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData({
      ...editFormData,
      [name]: value
    });
  };

  const handleSaveClick = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://localhost:3001/api/admin/companies/${editingCompany._id}`,
        editFormData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setCompanies(companies.map(company =>
        company._id === editingCompany._id ? response.data.company : company
      ));
      setEditingCompany(null);
      toast.success('Company updated successfully!');
    } catch (err) {
      console.error('Error updating company:', err);
      setError(err.response?.data?.message || 'Failed to update company');
      toast.error(err.response?.data?.message || 'Failed to update company');
    }
  };

  const handleCancelClick = () => {
    setEditingCompany(null);
  };

  const filteredCompanies = companies.filter(company =>
    company.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.farmerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteClick = (companyId) => {
    setShowDeleteConfirm(companyId);
  };

  const handleDeleteConfirm = async (companyId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://localhost:3001/api/admin/companies/${companyId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setCompanies(companies.filter(company => company._id !== companyId));
        setShowDeleteConfirm(null);
        toast.success(response.data.message || 'Company deleted successfully!');
      } else {
        throw new Error(response.data.message || 'Failed to delete company');
      }
    } catch (err) {
      console.error('Detailed delete error:', {
        message: err.message,
        response: err.response?.data,
        stack: err.stack
      });
      setError(err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || err.message);
      setShowDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(null);
  };

  const handleBanClick = (companyId) => {
    setShowBanReasons(companyId);
    setBanReason('');
  };

  const handleBanConfirm = async (companyId) => {
  if (!banReason) {
    toast.error('Please select a ban reason');
    return;
  }

  try {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Authentication token missing');
      return;
    }

    const response = await axios.post(
      `http://localhost:3001/api/admin/companies/${companyId}/ban`,
      { banReason }, // Send the ban reason in the request body
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.data?.success && response.data?.company) {
      setCompanies(companies.map(company => {
        if (company._id === companyId) {
          return {
            ...company,
            isBanned: true,
            banStartDate: response.data.company.banStartDate || new Date(),
            banEndDate: response.data.company.banEndDate || new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
            banMessage: response.data.company.banMessage || banReason
          };
        }
        return company;
      }));
      toast.success(response.data.message || 'Company banned successfully');
      setShowBanReasons(null);
    } else {
      throw new Error(response.data?.message || 'Invalid response from server');
    }
  } catch (err) {
    console.error('Ban error:', err);
    toast.error(err.response?.data?.message || err.message || 'Failed to ban company');
  }
};


  const handleBanCancel = () => {
    setShowBanReasons(null);
    setBanReason('');
  };

  const handleUnbanCompany = async (companyId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:3001/api/admin/companies/${companyId}/unban`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setCompanies(companies.map(company => {
          if (company._id === companyId) {
            return {
              ...company,
              isBanned: false,
              banStartDate: undefined,
              banEndDate: undefined,
              banMessage: undefined
            };
          }
          return company;
        }));
        toast.success(response.data.message);
      }
    } catch (err) {
      console.error('Error unbanning company:', err);
      toast.error(err.response?.data?.message || 'Failed to unban company');
    }
  };

  const getRemainingDays = (banEndDate) => {
    if (!banEndDate) return 0;
    const endDate = new Date(banEndDate);
    const today = new Date();
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (loading) return <div className="loading">Loading companies...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="companies-table-container">
      <div className="table-header">
        <h2>Company Management</h2>
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="companies-table">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Farmer Name</th>
              <th>Place</th>
              <th>Pincode</th>
              <th>District</th>
              <th>State</th>
              <th>Country</th>
              <th>Actions</th>
              <th>Ban Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredCompanies.length > 0 ? (
              filteredCompanies.map((company) => (
                <tr key={company._id} className={company.isBanned ? 'banned' : ''}>
                  <td>
                    {editingCompany?._id === company._id ? (
                      <input
                        type="text"
                        name="companyName"
                        value={editFormData.companyName}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      company.companyName
                    )}
                  </td>
                  <td>{company.farmerName}</td>
                  <td>
                    {editingCompany?._id === company._id ? (
                      <input
                        type="text"
                        name="place"
                        value={editFormData.place}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      company.place
                    )}
                  </td>
                  <td>
                    {editingCompany?._id === company._id ? (
                      <input
                        type="text"
                        name="pincode"
                        value={editFormData.pincode}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      company.pincode
                    )}
                  </td>
                  <td>
                    {editingCompany?._id === company._id ? (
                      <input
                        type="text"
                        name="district"
                        value={editFormData.district}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      company.district
                    )}
                  </td>
                  <td>
                    {editingCompany?._id === company._id ? (
                      <input
                        type="text"
                        name="state"
                        value={editFormData.state}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      company.state
                    )}
                  </td>
                  <td>
                    {editingCompany?._id === company._id ? (
                      <input
                        type="text"
                        name="country"
                        value={editFormData.country}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      company.country
                    )}
                  </td>
                  <td className="actions">
                    {editingCompany?._id === company._id ? (
                      <>
                        <button
                          className="save-btn"
                          onClick={handleSaveClick}
                        >
                          Save
                        </button>
                        <button
                          className="cancel-btn"
                          onClick={handleCancelClick}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="edit-btn"
                          onClick={() => handleEditClick(company)}
                        >
                          <FaEdit /> Edit
                        </button>
                        {showDeleteConfirm === company._id ? (
                          <div className="delete-confirm">
                            <span>Delete?</span>
                            <button
                              className="confirm-btn"
                              onClick={() => handleDeleteConfirm(company._id)}
                            >
                              <FaCheck />
                            </button>
                            <button
                              className="cancel-btn"
                              onClick={handleDeleteCancel}
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteClick(company._id)}
                          >
                            <FaTrash /> Delete
                          </button>
                        )}
                      </>
                    )}
                  </td>
                  <td>
                    {company.isBanned ? (
                      <div className="ban-status">
                        <span className="ban-message">{company.banMessage}</span>
                        <span className="ban-days">
                          {getRemainingDays(company.banEndDate)} days remaining
                        </span>
                        <button
                          className="unban-btn"
                          onClick={() => handleUnbanCompany(company._id)}
                        >
                          <FaUndo /> Unban
                        </button>
                      </div>
                    ) : showBanReasons === company._id ? (
                      <div className="ban-reason-dropdown">
                        <select
                          value={banReason}
                          onChange={(e) => setBanReason(e.target.value)}
                          className="ban-reason-select"
                        >
                          <option value="">Select a reason</option>
                          {banReasons.map((reason, index) => (
                            <option key={index} value={reason}>
                              {reason}
                            </option>
                          ))}
                        </select>
                        <div className="ban-confirm-buttons">
                          <button
                            className="confirm-ban-btn"
                            onClick={() => handleBanConfirm(company._id)}
                            disabled={!banReason}
                          >
                            <FaCheck /> Confirm
                          </button>
                          <button
                            className="cancel-ban-btn"
                            onClick={handleBanCancel}
                          >
                            <FaTimes /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="ban-btn"
                        onClick={() => handleBanClick(company._id)}
                        disabled={editingCompany?._id === company._id}
                      >
                        <FaBan /> Ban
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="no-companies">
                  No companies found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompaniesTable;