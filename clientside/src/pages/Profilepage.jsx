import React, { useState, useEffect, useCallback } from 'react';
import '../css/profilepage.scss';
import { FiUser, FiPackage, FiCheckCircle, FiLogOut, FiEdit, FiHome, FiTrash2, FiPlus } from 'react-icons/fi';
import { BsTrash } from 'react-icons/bs';
import axios from 'axios';
import { MdShoppingCartCheckout, MdLocationOn } from 'react-icons/md';
import { useNavigate, useLocation } from 'react-router-dom';

// Create a separate ProductCard component to manage its own state
const ProductCard = ({ product, navigate, handleDeleteProduct }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const allImages = [product.thumbnail, ...(product.images || [])].filter(Boolean);

    return (
        <div className="product-card">
            {/* Image Gallery Section (Left Side) */}
            <div className="product-gallery">
                <div className="main-image-container">
                    {allImages.length > 0 ? (
                        <img
                            src={allImages[currentImageIndex]}
                            alt={product.name}
                            className="main-product-image"
                            onClick={() => setCurrentImageIndex((prev) =>
                                (prev + 1) % allImages.length
                            )}
                        />
                    ) : (
                        <div className="no-image-placeholder">
                            <FiPackage className="placeholder-icon" />
                        </div>
                    )}
                </div>

                {/* Image Navigation Dots */}
                {allImages.length > 1 && (
                    <div className="image-dots">
                        {allImages.map((_, index) => (
                            <div
                                key={index}
                                className={`dot ${index === currentImageIndex ? 'active' : ''}`}
                                onClick={() => setCurrentImageIndex(index)}
                            />
                        ))}
                    </div>
                )}

                {/* Thumbnail Strip */}
                {allImages.length > 1 && (
                    <div className="thumbnail-strip">
                        {allImages.map((img, index) => (
                            <img
                                key={index}
                                src={img}
                                alt={`${product.name} ${index + 1}`}
                                className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                                onClick={() => setCurrentImageIndex(index)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Product Info Section (Right Side) */}
            <div className="product-info">
                <h3>{product.name}</h3>
                <div className="product-meta">
                    <span className="category">{product.category}</span>
                    <span className="date">Added: {new Date(product.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="description">{product.description}</p>

                <div className="product-specs">
                    <div className="spec-item">
                        <span className="spec-label">Price:</span>
                        <span className="spec-value">₹{product.price}/{product.unit}</span>
                    </div>
                    <div className="spec-item">
                        <span className="spec-label">Available:</span>
                        <span className="spec-value">{product.quantity} {product.unit}(s)</span>
                    </div>
                </div>

                <div className="product-actions">
                    <button
                        className="action-btn edit-btn"
                        onClick={() => navigate(`/editProduct/${product._id}`)}
                        title="Edit Product"
                    >
                        <FiEdit />
                    </button>
                    <button
                        className="action-btn delete-btn"
                        onClick={() => handleDeleteProduct(product._id)}
                        title="Delete Product"
                    >
                        <FiTrash2 />
                    </button>
                </div>
            </div>
        </div>
    );
};

const Profilepage = () => {
    const location = useLocation();
    const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'profile');
    const [userData, setUserData] = useState(null);
    const [userProducts, setUserProducts] = useState([]);
    const [userAddresses, setUserAddresses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [newAddress, setNewAddress] = useState({
        name: '',
        phonenumber: '',
        housename: '',
        city: '',
        pincode: '',
        district: '',
        state: '',
        country: '',
        type: 'Home'
    });

    const [showProfileForm, setShowProfileForm] = useState(false);
    const [editProfileData, setEditProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        role: ''
    });

    const [showEditAddressForm, setShowEditAddressForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [editAddressData, setEditAddressData] = useState({
        name: '',
        phonenumber: '',
        housename: '',
        city: '',
        pincode: '',
        district: '',
        state: '',
        country: '',
        type: 'Home'
    });

    const [myOrders, setMyOrders] = useState([]);
    const [receivedOrders, setReceivedOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [errorOrders, setErrorOrders] = useState('');
    const [userRole, setUserRole] = useState('');

    const navigate = useNavigate();

    const getAuthToken = () => localStorage.getItem('token');

    const handleLogout = useCallback(() => {
        localStorage.removeItem('token');
        navigate('/login');
    }, [navigate]);

    const handleEdit = () => {
        navigate('/editProfile')
    }

    const handleHome = () => {
        navigate('/main')
    }

    const handleDeleteProduct = async (productId) => {
        try {
            const token = getAuthToken();
            await axios.delete(`http://localhost:3001/api/deleteProduct/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUserProducts(); // Refresh the product list
        } catch (error) {
            console.error('Error deleting product:', error);
            setError(error.response?.data?.message || error.message);
        }
    };

    const fetchUserData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = getAuthToken();
            if (!token) throw new Error('No authentication token found');

            const response = await axios.get('http://localhost:3001/api/getUserData', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!response.data || typeof response.data.usr !== 'object') {
                throw new Error('Invalid user data received');
            }
            setUserData(response.data.usr);
        } catch (error) {
            console.error('[Profile] Error:', error);
            setError(error.response?.data?.message || error.message);
            if ([401, 403].includes(error.response?.status)) {
                console.log('Logging out due to 401/403 status.');
                handleLogout();
            }
        } finally {
            setLoading(false);
        }
    }, [handleLogout]);

    const fetchUserProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = getAuthToken();
            if (!token) throw new Error('No authentication token found');

            const response = await axios.get('http://localhost:3001/api/getProducts', {
                headers: { Authorization: `Bearer ${token}` }
            });

            setUserProducts(response.data.products || []);
        } catch (error) {
            console.error('[Products] Error:', error);
            setError(error.response?.data?.message || error.message);
            if ([401, 403].includes(error.response?.status)) handleLogout();
        } finally {
            setLoading(false);
        }
    }, [handleLogout]);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            handleLogout();
            return;
        }

        if (activeTab === 'profile') {
            fetchUserData();
        } else if (activeTab === 'products') {
            fetchUserProducts();
        }
    }, [activeTab, fetchUserData, fetchUserProducts, handleLogout]);


    const fetchUserAddresses = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = getAuthToken();
            if (!token) throw new Error('No authentication token found');

            const response = await axios.get('http://localhost:3001/api/getAddresses', {
                headers: { Authorization: `Bearer ${token}` }
            });

            setUserAddresses(response.data.data || []);
        } catch (error) {
            console.error('[Addresses] Error:', error);
            setError(error.response?.data?.message || error.message);
            if ([401, 403].includes(error.response?.status)) handleLogout();
        } finally {
            setLoading(false);
        }
    }, [handleLogout]);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            handleLogout();
            return;
        }
        if (activeTab === 'profile') {
            fetchUserData();
        } else if (activeTab === 'products') {
            fetchUserProducts();
        } else if (activeTab === 'savedaddress') {
            fetchUserAddresses();
        }
    }, [activeTab, fetchUserData, fetchUserProducts, fetchUserAddresses, handleLogout]);

    const handleDeleteAddress = async (addressId) => {
        try {
            const token = getAuthToken();
            await axios.delete(`http://localhost:3001/api/deleteAddress/${addressId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUserAddresses(); // Refresh the address list
        } catch (error) {
            console.error('Error deleting address:', error);
            setError(error.response?.data?.message || error.message);
        }
    };

    const handleAddAddressClick = () => {
        setShowAddressForm(true);
    };

    const handleCloseForm = () => {
        setShowAddressForm(false);
        setNewAddress({
            name: '',
            phonenumber: '',
            housename: '',
            city: '',
            pincode: '',
            district: '',
            state: '',
            country: '',
            type: 'Home'
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewAddress(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddAddressSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = getAuthToken();
            await axios.post('http://localhost:3001/api/addAddresses', newAddress, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUserAddresses();
            handleCloseForm();
        } catch (error) {
            console.error('Error adding address:', error);
            setError(error.response?.data?.message || error.message);
        }
    };


    const fetchReceivedOrders = useCallback(async () => {
        setLoadingOrders(true);
        setErrorOrders('');
        try {
            const token = getAuthToken();
            const response = await axios.get('http://localhost:3001/api/receivedorders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Orders data:', response.data);
            const ordersData = Array.isArray(response.data?.orders) ?
                response.data.orders :
                [];

            setReceivedOrders(ordersData);
        } catch (error) {
            console.error('Error fetching received orders:', error);
            setErrorOrders(error.response?.data?.message || 'Failed to load orders');
        } finally {
            setLoadingOrders(false);
        }
    }, []); // Remove the userData?.companyId dependency

    const handleEditProfileClick = () => {
        setEditProfileData({
            name: userData.name || '',
            email: userData.email || '',
            phone: userData.phone || '',
            role: userData.role || ''
        });
        setShowProfileForm(true);
    };

    const handleCloseProfileForm = () => {
        setShowProfileForm(false);
    };

    const handleProfileInputChange = (e) => {
        const { name, value } = e.target;
        setEditProfileData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = getAuthToken();
            await axios.put('http://localhost:3001/api/updateUserData', editProfileData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUserData(); // Refresh user data
            handleCloseProfileForm();
        } catch (error) {
            console.error('Error updating profile:', error);
            setError(error.response?.data?.message || error.message);
        }
    };

    const handleEditAddressClick = (address) => {
        setEditingAddress(address._id);
        setEditAddressData({
            name: address.name || '',
            phonenumber: address.phonenumber || '',
            housename: address.housename || '',
            city: address.city || '',
            pincode: address.pincode || '',
            district: address.district || '',
            state: address.state || '',
            country: address.country || '',
            type: address.type || 'Home'
        });
        setShowEditAddressForm(true);
    };

    const handleCloseEditAddressForm = () => {
        setShowEditAddressForm(false);
        setEditingAddress(null);
        setEditAddressData({
            name: '',
            phonenumber: '',
            housename: '',
            city: '',
            pincode: '',
            district: '',
            state: '',
            country: '',
            type: 'Home'
        });
    };

    const handleEditAddressChange = (e) => {
        const { name, value } = e.target;
        setEditAddressData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEditAddressSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = getAuthToken();
            await axios.put(`http://localhost:3001/api/editAddress/${editingAddress}`, editAddressData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUserAddresses(); // Refresh addresses
            handleCloseEditAddressForm();
        } catch (error) {
            console.error('Error updating address:', error);
            setError(error.response?.data?.message || error.message);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            handleLogout();
            return;
        }

        // Decode token to get user role (assuming your token payload includes 'role')
        // This is a basic way; a more secure way involves backend endpoint to get user role.
        try {
            const decodedToken = JSON.parse(atob(token.split('.')[1]));
            setUserRole(decodedToken.role.toLowerCase()); // Assuming 'role' exists in your JWT payload
        } catch (e) {
            console.error("Error decoding token:", e);
            setUserRole('');
            handleLogout();
        }


        // Function to fetch orders based on tab
        const fetchOrders = async () => {
            setLoadingOrders(true);
            setErrorOrders(null);
            try {
                if (activeTab === 'myorders') {
                    const response = await axios.get('http://localhost:3001/api/myorders', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setMyOrders(response.data.orders);
                } else if (activeTab === 'ordersrecieved' && userRole === 'farmer') { // Only fetch if user is a seller
                    const response = await axios.get('http://localhost:3001/api/receivedorders', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setReceivedOrders(response.data.orders);
                }
            } catch (err) {
                console.error("Error fetching orders:", err.response?.data || err.message);
                setErrorOrders("Failed to load orders. Please try again.");
            } finally {
                setLoadingOrders(false);
            }
        };

        // Fetch orders when activeTab changes to 'myorders' or 'ordersrecieved'
        if (activeTab === 'myorders' || (activeTab === 'ordersrecieved' && userRole === 'farmer')) {
            fetchOrders();
        }
    }, [activeTab, userRole]); // Re-run when activeTab or userRole changes


    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            handleLogout();
            return;
        }

        if (activeTab === 'profile') {
            fetchUserData();
        } else if (activeTab === 'products') {
            fetchUserProducts();
        } else if (activeTab === 'ordersreceived') {  // Fixed spelling
            fetchReceivedOrders();
        } else if (activeTab === 'savedaddress') {
            fetchUserAddresses();
        } else if (activeTab === 'myorders') {
            fetchMyOrders();
        }
    }, [activeTab, fetchUserData, fetchUserProducts, fetchReceivedOrders, fetchUserAddresses, handleLogout]);


    const handleConfirmDelivered = async (orderId) => {
        try {
            setLoading(true);

            // Debugging: Log before request
            console.log(`Attempting to mark order ${orderId} as delivered`);

            const response = await axios.put(`http://localhost:3001/api/confirmOrderDelivered/${orderId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            // Debugging: Log response
            console.log('Delivery confirmation response:', response.data);

            if (response.data.success) {
                // Update UI state
                setReceivedOrders(prev => prev.map(order =>
                    order._id === orderId ? {
                        ...order,
                        status: 'Delivered',
                        deliveredAt: new Date().toISOString()
                    } : order
                ));
                alert('Delivery confirmed successfully!');
            } else {
                alert(`Action failed: ${response.data.message}`);
            }
        } catch (error) {
            // Enhanced error logging
            console.error('Full error object:', error);
            console.error('Error response:', error.response);

            let errorMessage = 'Failed to confirm delivery';
            if (error.response) {
                errorMessage = error.response.data?.message ||
                    error.response.statusText ||
                    `Server error (${error.response.status})`;
            } else if (error.request) {
                errorMessage = 'No response from server';
            }

            alert(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };


    const fetchMyOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3001/api/myorders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Orders response:', response.data); // Add this line
            setMyOrders(response.data.orders || []);
        } catch (error) {
            setErrorOrders('Failed to load orders');
        }
    };


    const handleCancelOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) throw new Error('Authentication required');

            // Optimistic UI update
            setMyOrders(prev => prev.map(o =>
                o._id === orderId ? { ...o, status: 'Cancelled' } : o
            ));

            // Correct endpoint that matches your backend route
            const response = await axios.patch(
                `http://localhost:3001/api/orders/${orderId}/status`,  // Added 'orders/' to match backend
                { status: 'Cancelled' },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to cancel order');
            }

            // Optional: Refresh orders to get the latest status
            fetchMyOrders();

        } catch (error) {
            console.error('Cancel error:', error);
            setErrorOrders(error.response?.data?.message || error.message);

            // Revert UI on error
            setMyOrders(prev => prev.map(o =>
                o._id === orderId ? { ...o, status: o.status } : o
            ));
        }
    };

    return (
        <div className="profile-page-container">
            {/* Modern Sidebar */}
            <div className="modern-sidebar">
                <div className="sidebar-header">
                    <h2>AgroSphere</h2>
                </div>

                <nav className="sidebar-nav">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                    >
                        <FiUser className="nav-icon" />
                        <span>Profile</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
                    >
                        <FiPackage className="nav-icon" />
                        <span>Products Added</span>
                    </button>

                    {userRole === 'farmer' && ( // Only show if the user has 'seller' role
                        <button
                            onClick={() => setActiveTab('ordersreceived')}  // Fixed spelling
                            className={`nav-item ${activeTab === 'ordersreceived' ? 'active' : ''}`}
                        >
                            <FiCheckCircle className="nav-icon" />
                            <span>Orders Received</span>
                        </button>
                    )}

                    <button
                        onClick={() => setActiveTab('myorders')}
                        className={`nav-item ${activeTab === 'myorders' ? 'active' : ''}`}
                    >
                        <MdShoppingCartCheckout className="nav-icon" />
                        <span>My Orders</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('savedaddress')}
                        className={`nav-item ${activeTab === 'savedaddress' ? 'active' : ''}`}
                    >
                        <MdLocationOn className="nav-icon" />
                        <span>Saved Addresses</span>
                    </button>
                </nav>
                <div className='under-btn'>
                    <button onClick={handleLogout} className="logout-btn">
                        <FiLogOut className="nav-icon" />
                        <span>Logout</span>
                    </button>

                    <button onClick={handleHome} className="home-btn">
                        <FiHome className="nav-icon" />
                        <span>Go Home</span>
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="content-area">
                {activeTab === 'profile' && (
                    <div className="profile-content">
                        {loading ? (
                            <div className="loading-spinner">Loading...</div>
                        ) : error ? (
                            <div className="error-message">
                                {error}
                                <button onClick={fetchUserData} className="retry-btn">
                                    Try Again
                                </button>
                            </div>
                        ) : userData ? (
                            <div className="profile-details">
                                <div className="profile-card">
                                    <div className="profile-header">
                                        <div className="profile-image-container">
                                            {userData.profileImage && userData.profileImage !== "https://yourapp.com/default-avatar.png" ? (
                                                <img
                                                    src={userData.profileImage}
                                                    alt="Profile"
                                                    className="profile-image"
                                                />
                                            ) : (
                                                <FiUser className="default-profile-icon" />
                                            )}
                                        </div>
                                        <h3>Personal Information</h3>
                                    </div>
                                    <div className="profile-body">
                                        <div className="detail-row">
                                            <span className="detail-label">Name:</span>
                                            <span className="detail-value">{userData.name || 'Not provided'}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Email:</span>
                                            <span className="detail-value">{userData.email}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Phone:</span>
                                            <span className="detail-value">{userData.phone || 'Not provided'}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Role:</span>
                                            <span className="detail-value">{userData.role || 'Not specified'}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Member Since:</span>
                                            <span className="detail-value">
                                                {new Date(userData.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <div className='detail-row'>
                                            <button onClick={handleEditProfileClick} className="logout-btnn">
                                                <FiEdit className="nav-icon" />
                                                <span>Edit Profile</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
                {showProfileForm && (
                    <div className="profile-form-modal">
                        <div className="modal-backdrop" onClick={handleCloseProfileForm}></div>
                        <div className="profile-form-container">
                            <div className="form-header">
                                <h3>Edit Profile</h3>
                                <button className="close-btn" onClick={handleCloseProfileForm}>
                                    &times;
                                </button>
                            </div>
                            <form onSubmit={handleProfileSubmit}>
                                <div className="form-group">
                                    <label>Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={editProfileData.name}
                                        onChange={handleProfileInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={editProfileData.email}
                                        onChange={handleProfileInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={editProfileData.phone}
                                        onChange={handleProfileInputChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Role</label>
                                    <select
                                        name="role"
                                        value={editProfileData.role}
                                        onChange={handleProfileInputChange}
                                    >
                                        <option value="farmer">Farmer</option>
                                        <option value="buyer">Buyer</option>
                                        <option value="both">Both</option>
                                    </select>
                                </div>
                                <div className="form-actions">
                                    <button type="button" onClick={handleCloseProfileForm}>
                                        Cancel
                                    </button>
                                    <button type="submit">
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === 'products' && (
                    <div className="products-content">
                        {loading ? (
                            <div className="loading-spinner">Loading...</div>
                        ) : error ? (
                            <div className="error-message">
                                {error}
                                <button onClick={fetchUserProducts} className="retry-btn">
                                    Try Again
                                </button>
                            </div>
                        ) : userProducts.length > 0 ? (
                            <div className="products-grid">
                                {userProducts.map(product => (
                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                        navigate={navigate}
                                        handleDeleteProduct={handleDeleteProduct}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="no-products">
                                <p>No products found for your company</p>
                                <button
                                    className="add-product-btn"
                                    onClick={() => navigate('/addProduct')}
                                >
                                    Add Your First Product
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'ordersreceived' && userRole === 'farmer' && (
                    <div className="orders-received-content">
                        <h3>Orders Received</h3>
                        {loadingOrders && <div className="loading-spinner">Loading...</div>}
                        {errorOrders && <p className="error-message">{errorOrders}</p>}

                        {!loadingOrders && receivedOrders.length === 0 ? (
                            <p className="no-orders">No orders received yet.</p>
                        ) : (
                            <div className="order-list">
                                {receivedOrders.map(order => {
                                    // Add some defensive checks
                                    const product = order.productId || {};
                                    const user = order.userId || {};
                                    const address = order.deliveryAddress || {};

                                    return (
                                        <div key={order._id} className="order-card">
                                            <div className="order-header">
                                                <div>
                                                    <h4>Order #{order.orderId || 'N/A'}</h4>
                                                    <p className="order-company">
                                                        {product.companyID?.companyName || 'Your Farm'}
                                                    </p>
                                                </div>
                                                <span className={`status-badge ${order.status?.toLowerCase() || 'pending'}`}>
                                                    {order.status || 'Pending'}
                                                </span>
                                            </div>

                                            <div className="order-body">
                                                <div className="product-info">
                                                    <img
                                                        src={order.productId?.thumbnail || '/placeholder-product.jpg'}
                                                        alt={order.productId?.name}
                                                        className="product-image"
                                                    />
                                                    <div>
                                                        <h5>{order.productName || order.productId?.name}</h5>
                                                        <p>₹{order.priceAtOrder || order.productId?.priceAtOrder} per unit</p>
                                                        <p>Quantity: {order.quantity}</p>
                                                        <p>Total: ₹{order.totalAmount}</p>
                                                    </div>
                                                </div>

                                                <div className="customer-info">
                                                    <h6>Customer Details:</h6>
                                                    {order.userId ? (
                                                        <>
                                                            <p>Name: {order.userId.name}</p>
                                                            <p>Email: {order.userId.email}</p>
                                                            {order.userId.phone && <p>Phone: {order.userId.phone}</p>}
                                                        </>
                                                    ) : (
                                                        <p>Customer information not available</p>
                                                    )}
                                                </div>

                                                <div className="delivery-info">
                                                    <h6>Delivery Address:</h6>
                                                    <p>{order.deliveryAddress.name}</p>
                                                    <p>{order.deliveryAddress.housename}</p>
                                                    <p>{order.deliveryAddress.city}, {order.deliveryAddress.district}</p>
                                                    <p>{order.deliveryAddress.state} - {order.deliveryAddress.pincode}</p>
                                                    <p>Phone: {order.deliveryAddress.phonenumber}</p>
                                                </div>
                                            </div>

                                            <div className="order-actions">
                                                {order.status !== 'Delivered' && (
                                                    <button
                                                        onClick={() => handleConfirmDelivered(order._id)}
                                                        className="confirm-delivery-btn"
                                                        disabled={order.status === 'Cancelled'}
                                                    >
                                                        {order.status === 'Shipped' ? 'Confirm Delivery' : 'Update Status'}
                                                    </button>
                                                )}
                                                {order.status === 'Delivered' && order.deliveredAt && (
                                                    <p className="delivery-date">
                                                        Delivered on: {new Date(order.deliveredAt).toLocaleDateString()}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'myorders' && (
                    <div className="my-orders-content">
                        <h3>My Orders</h3>
                        {loadingOrders && <p>Loading your orders...</p>}
                        {errorOrders && <p className="error-message">{errorOrders}</p>}
                        {!loadingOrders && myOrders.length === 0 && <p>You haven't placed any orders yet.</p>}

                        <div className="order-list">
                            {myOrders.map(order => (
                                <div key={order._id} className="order-card my-order-card">
                                    <div className="order-card-header">
                                        <h4>Order ID: {order.orderId}</h4>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span className={`order-status ${order.status.toLowerCase()}`}>
                                                Status: {order.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="order-card-body">
                                        <div className="product-info">
                                            <img src={order.productImage} alt={order.productName} className="product-thumb" />
                                            <div>
                                                <h5>{order.productName}</h5>
                                                <p>Quantity: {order.quantity}</p>
                                                <p>Total Paid: ₹{order.totalAmount}</p>
                                            </div>
                                        </div>
                                        <div className="delivery-info">
                                            <p>Order Date: {formatDate(order.orderDate)}</p>
                                            <p>Expected Delivery: {formatDate(order.expectedDeliveryDate)}</p>
                                            {order.status === 'Delivered' && order.deliveredAt && (
                                                <p className="delivery-success-message">
                                                    Order Delivered Successfully on {formatDate(order.deliveredAt)}!
                                                </p>
                                            )}
                                        </div>
                                        <div className="order-actions">
                                            <button
                                                className="cancel-btn"
                                                onClick={() => handleCancelOrder(order._id)}
                                                disabled={!['Pending', 'Processing'].includes(order.status)}
                                            >
                                                Cancel Order
                                            </button>
                                            <button className="track-btn">
                                                Track Order
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}


                {activeTab === 'savedaddress' && (
                    <div className="addresses-content">
                        <div className="content-header">
                            <h1>Saved Addresses</h1>
                            <p>Manage your delivery addresses</p>
                            {userAddresses.length > 0 && (
                                <button className='nmbn' onClick={handleAddAddressClick}>
                                    <FiPlus className="nav-icon" />
                                    Add a new address
                                </button>
                            )}
                        </div>

                        {loading ? (
                            <div className="loading-spinner">Loading...</div>
                        ) : error ? (
                            <div className="error-message">
                                {error}
                                <button onClick={fetchUserAddresses} className="retry-btn">
                                    Try Again
                                </button>
                            </div>
                        ) : userAddresses.length > 0 ? (
                            <div className="addresses-grid">
                                {userAddresses.map((address) => (
                                    <div key={address._id} className="address-card">
                                        <div className="address-header">
                                            <h3>{address.type || 'Address'}</h3>
                                            <div className="address-actions">
                                                <button
                                                    className="action-btn edit-btn"
                                                    onClick={() => handleEditAddressClick(address)}
                                                >
                                                    <FiEdit />
                                                </button>
                                                <button
                                                    className="action-btn delete-btn"
                                                    onClick={() => handleDeleteAddress(address._id)}
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="address-body">
                                            <p><strong>{address.name}</strong></p>
                                            <p>{address.housename}</p>
                                            <p>{address.city}, {address.district}</p>
                                            <p>{address.state}, {address.country} - {address.pincode}</p>
                                            <p>Phone: {address.phonenumber}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="no-addresses">
                                <p>No saved addresses found</p>
                                <button
                                    className="add-address-btn"
                                    onClick={handleAddAddressClick}
                                >
                                    <FiPlus /> Add New Address
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Add Address Modal */}
                {(showAddressForm) && (
                    <div className="address-modal">
                        <div className="modal-overlay" onClick={handleCloseForm}></div>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h3>Add New Address</h3>
                                <button className="close-btn" onClick={handleCloseForm}>
                                    &times;
                                </button>
                            </div>
                            <form onSubmit={handleAddAddressSubmit}>
                                <div className="form-group">
                                    <label>Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={newAddress.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phonenumber"
                                        value={newAddress.phonenumber}
                                        onChange={handleInputChange}
                                        pattern="[0-9]{10}"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>House Name/Number</label>
                                    <input
                                        type="text"
                                        name="housename"
                                        value={newAddress.housename}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={newAddress.city}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={newAddress.pincode}
                                        onChange={handleInputChange}
                                        pattern="[0-9]{6}"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>District</label>
                                    <input
                                        type="text"
                                        name="district"
                                        value={newAddress.district}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={newAddress.state}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Country</label>
                                    <input
                                        type="text"
                                        name="country"
                                        value={newAddress.country}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Address Type</label>
                                    <select
                                        name="type"
                                        value={newAddress.type}
                                        onChange={handleInputChange}
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Work">Work</option>
                                    </select>
                                </div>
                                <div className="form-actions">
                                    <button type="button" onClick={handleCloseForm}>
                                        Cancel
                                    </button>
                                    <button type="submit">
                                        Save Address
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Edit Address Modal */}
                {(showEditAddressForm) && (
                    <div className="address-modal">
                        <div className="modal-overlay" onClick={handleCloseEditAddressForm}></div>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h3>Edit Address</h3>
                                <button className="close-btn" onClick={handleCloseEditAddressForm}>
                                    &times;
                                </button>
                            </div>
                            <form onSubmit={handleEditAddressSubmit}>
                                <div className="form-group">
                                    <label>Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={editAddressData.name}
                                        onChange={handleEditAddressChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phonenumber"
                                        value={editAddressData.phonenumber}
                                        onChange={handleEditAddressChange}
                                        pattern="[0-9]{10}"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>House Name/Number</label>
                                    <input
                                        type="text"
                                        name="housename"
                                        value={editAddressData.housename}
                                        onChange={handleEditAddressChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={editAddressData.city}
                                        onChange={handleEditAddressChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={editAddressData.pincode}
                                        onChange={handleEditAddressChange}
                                        pattern="[0-9]{6}"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>District</label>
                                    <input
                                        type="text"
                                        name="district"
                                        value={editAddressData.district}
                                        onChange={handleEditAddressChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={editAddressData.state}
                                        onChange={handleEditAddressChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Country</label>
                                    <input
                                        type="text"
                                        name="country"
                                        value={editAddressData.country}
                                        onChange={handleEditAddressChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Address Type</label>
                                    <select
                                        name="type"
                                        value={editAddressData.type}
                                        onChange={handleEditAddressChange}
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Work">Work</option>
                                    </select>
                                </div>
                                <div className="form-actions">
                                    <button type="button" onClick={handleCloseEditAddressForm}>
                                        Cancel
                                    </button>
                                    <button type="submit">
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}



            </div>
        </div>
    );
};

export default Profilepage;