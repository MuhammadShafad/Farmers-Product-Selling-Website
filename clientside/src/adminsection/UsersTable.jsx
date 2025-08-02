import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaSearch, FaCheck, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import '../css/toastify.css';

const UsersTable = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUserId, setEditingUserId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3001/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUsers(response.data.users);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError(err.response?.data?.message || 'Failed to load users');
        setLoading(false);
        toast.error(err.response?.data?.message || 'Failed to load users');
      }
    };

    fetchUsers();
  }, []);

  const handleEditClick = (user) => {
    setEditingUserId(user._id);
    setEditFormData({
      name: user.name,
      email: user.email,
      phone: user.phone
    });
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData({
      ...editFormData,
      [name]: value
    });
  };

  const handleSaveClick = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://localhost:3001/api/admin/users/${userId}`,
        editFormData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setUsers(users.map(user =>
        user._id === userId ? { ...user, ...editFormData } : user
      ));
      setEditingUserId(null);
      toast.success('User updated successfully!');
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err.response?.data?.message || 'Failed to update user');
      toast.error(err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleCancelClick = () => {
    setEditingUserId(null);
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteClick = (userId) => {
    setShowDeleteConfirm(userId);
  };

  const handleDeleteConfirm = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3001/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUsers(users.filter((user) => user._id !== userId));
      setShowDeleteConfirm(null);
      toast.success('User deleted successfully!');
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || 'Failed to delete user');
      setShowDeleteConfirm(null);
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(null);
  };

  if (loading) return <div className="loading">Loading users...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="users-table-container">
      <div className="table-header">
        <h2>User Management</h2>
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Phone</th>
              {/* <th>Password</th> */}
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>
                    {editingUserId === user._id ? (
                      <input
                        type="text"
                        name="name"
                        value={editFormData.name}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      user.name
                    )}
                  </td>

                  <td>
                    {editingUserId === user._id ? (
                      <input
                        type="text"
                        name="name"
                        value={editFormData.role}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      user.role
                    )}
                  </td>

                  <td>
                    {editingUserId === user._id ? (
                      <input
                        type="email"
                        name="email"
                        value={editFormData.email}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      user.email
                    )}
                  </td>
                  <td>
                    {editingUserId === user._id ? (
                      <input
                        type="text"
                        name="phone"
                        value={editFormData.phone}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      user.phone || '-'
                    )}
                  </td>

                  {/* <td>
                    {editingUserId === user._id ? (
                      <input
                        type="text"
                        name="name"
                        value={editFormData.password}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      user.password
                    )}
                  </td> */}

                  <td>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="actions">
                    {editingUserId === user._id ? (
                      <>
                        <button
                          className="save-btn"
                          onClick={() => handleSaveClick(user._id)}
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
                          onClick={() => handleEditClick(user)}
                        >
                          <FaEdit /> Edit
                        </button>
                        {showDeleteConfirm === user._id ? (
                          <div className="delete-confirm">
                            <span>Delete?</span>
                            <button
                              className="confirm-btn"
                              onClick={() => handleDeleteConfirm(user._id)}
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
                            onClick={() => handleDeleteClick(user._id)}
                          >
                            <FaTrash /> Delete
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-users">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersTable;