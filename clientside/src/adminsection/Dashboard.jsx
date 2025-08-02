import React, { useState, useEffect } from 'react';
import {
  FaUser, FaUsers, FaBox, FaBuilding, FaMapMarkerAlt,
  FaBars, FaTimes, FaSignOutAlt, FaEdit, FaSave,
  FaEye, FaEyeSlash, FaBan // Added FaBan for cancel button
} from 'react-icons/fa';
import axios from 'axios';
import './dashboard.scss'; // Ensure your SCSS is imported
import UsersTable from './UsersTable';
import ProductsTable from './ProductsTable';
import CompaniesTable from './CompaniesTable';
import AddressesTable from './AddressTable';

// AdminProfileCard component - MODIFIED
const AdminProfileCard = ({ adminId, adminData, onUpdateAdmin }) => {
  const [admin, setAdmin] = useState(adminData);
  const [loading, setLoading] = useState(false); // Loading is mostly handled by parent now
  const [error, setError] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false); // Control modal visibility
  const [editData, setEditData] = useState({
    name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});

  useEffect(() => {
    // Initialize editData when adminData changes or component mounts
    if (adminData) {
      setAdmin(adminData);
      setEditData({
        name: adminData.name,
        email: adminData.email,
        phone: adminData.phone,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  }, [adminData]);

  const validatePassword = () => {
    const errors = {};

    // Only validate password fields if newPassword is being set
    if (editData.newPassword) {
      if (editData.newPassword.length < 8) {
        errors.newPassword = 'Password must be at least 8 characters.';
      }
      if (editData.newPassword !== editData.confirmPassword) {
        errors.confirmPassword = 'New passwords do not match.';
      }
      if (!editData.currentPassword) {
        errors.currentPassword = 'Current password is required to change password.';
      }
    } else if (editData.currentPassword || editData.confirmPassword) {
      // If user types in current/confirm but not new, still flag it.
       errors.newPassword = 'New password is required if changing password.';
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEditClick = () => {
    // Reset password fields and errors when opening modal
    setEditData(prev => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }));
    setPasswordErrors({});
    setShowEditModal(true);
  };

  const handleCancelEdit = () => {
    // Reset editData to current admin data
    setEditData({
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setPasswordErrors({});
    setShowEditModal(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault(); // Prevent default form submission

    if (!validatePassword()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const dataToSend = {
        name: editData.name,
        email: editData.email,
        phone: editData.phone,
      };

      // Only include password fields if new password is provided
      if (editData.newPassword) {
        dataToSend.currentPassword = editData.currentPassword;
        dataToSend.password = editData.newPassword;
      }

      const response = await axios.put(`http://localhost:3001/api/admin/${adminId}`, dataToSend, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setAdmin(response.data.admin);
      onUpdateAdmin(response.data.admin); // Notify parent component (Dashboard) to update its admin state
      setShowEditModal(false);
      setLoading(false);
      // Success message if needed
    } catch (err) {
      console.error('Error updating admin:', err.response?.data?.message || err.message);
      setError(err.response?.data?.message || 'Failed to update admin details.');
      setLoading(false);
      // Keep modal open to show error
    }
  };

  if (!admin) return <div className="error">Admin data not available for profile card.</div>;

  return (
    <div className="profile-card">
      <div className="card-header">
        <h2>Admin Profile</h2>
      </div>

      <div className="card-content">
        <div className="profile-field">
          <span className="field-label">Name:</span>
          <span className="field-value">{admin.name}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Email:</span>
          <span className="field-value">{admin.email}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Phone:</span>
          <span className="field-value">{admin.phone}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Role:</span>
          <span className="field-value">{admin.role}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Joined:</span>
          <span className="field-value">
            {new Date(admin.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="profile-field">
          <button className="edit-btn" onClick={handleEditClick}>
          <FaEdit /> Edit
        </button>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={handleCancelEdit}> {/* Click overlay to close */}
          <div className="modal-content" onClick={e => e.stopPropagation()}> {/* Stop propagation to prevent closing */}
            <h2>Edit Admin Profile</h2>
            {error && <div className="error-message">{error}</div>}
            <form className="edit-form" onSubmit={handleSave}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={editData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={editData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="password-section">
                <h3>Change Password (Optional)</h3>

                <div className="form-group">
                  <label>Current Password</label>
                  <div className="password-input">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      name="currentPassword"
                      value={editData.currentPassword}
                      onChange={handleInputChange}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <span className="error-message">{passwordErrors.currentPassword}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>New Password</label>
                  <div className="password-input">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      value={editData.newPassword}
                      onChange={handleInputChange}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {passwordErrors.newPassword && (
                    <span className="error-message">{passwordErrors.newPassword}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Confirm New Password</label>
                  <div className="password-input">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={editData.confirmPassword}
                      onChange={handleInputChange}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <span className="error-message">{passwordErrors.confirmPassword}</span>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="save-btn" disabled={loading}>
                  {loading ? 'Saving...' : <><FaSave /> Save</>}
                </button>
                <button type="button" className="cancel-btn" onClick={handleCancelEdit} disabled={loading}>
                  <FaBan /> Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Dashboard component (remains largely the same, but passes admin data to AdminProfileCard)
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [admin, setAdmin] = useState(null); // This will hold the main admin data for the dashboard
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <FaUser /> },
    { id: 'users', label: 'Users', icon: <FaUsers /> },
    { id: 'products', label: 'Products', icon: <FaBox /> },
    { id: 'companies', label: 'Companies', icon: <FaBuilding /> },
    { id: 'addresses', label: 'Addresses', icon: <FaMapMarkerAlt /> },
  ];

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  // Function to update admin data in Dashboard's state when AdminProfileCard saves changes
  const handleAdminUpdate = (updatedAdminData) => {
    setAdmin(updatedAdminData);
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await axios.get(`http://localhost:3001/api/admin/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAdmin(response.data.admin);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch admin data:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load admin data');
        setLoading(false);

        if (err.response?.status === 401 || err.response?.status === 403) {
          logout(); // Redirect to login on auth failure
        }
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="error">
        {error}
        <button onClick={() => window.location.reload()}>Try Again</button>
        <button onClick={logout}>Go to Login</button>
      </div>
    );
  }

  if (!admin) {
    return <div className="error">Admin data not available</div>;
  }

  return (
    <div className={`dashboard ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Admin Dashboard</h2>
          <button className="toggle-btn" onClick={toggleSidebar}>
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <div className="sidebar-content">
          <ul className="sidebar-menu">
            {tabs.map((tab) => (
              <li
                key={tab.id}
                className={`menu-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="menu-icon">{tab.icon}</span>
                {sidebarOpen && <span className="menu-label">{tab.label}</span>}
              </li>
            ))}
          </ul>

          <div className="sidebar-footer">
            <button className="logout-btn" onClick={logout}>
              <span className="menu-icon"><FaSignOutAlt /></span>
              {sidebarOpen && <span className="menu-label">Logout</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <h1>{tabs.find(t => t.id === activeTab)?.label || 'Dashboard'}</h1>
        <div className="content">
          {activeTab === 'profile' && admin._id && (
            <AdminProfileCard
              adminId={admin._id}
              adminData={admin} // Pass the main admin data down
              onUpdateAdmin={handleAdminUpdate} // Pass callback to update parent state
            />
          )}
          {activeTab === 'users' && <UsersTable />}
          {activeTab === 'products' && <ProductsTable />}
          {activeTab === 'companies' && <CompaniesTable />}
          {activeTab === 'addresses' && <AddressesTable />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;