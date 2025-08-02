import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../css/proceedbuy.scss';
import { IoArrowBack } from "react-icons/io5";

const decodeJWT = (token) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        console.error("Error decoding token:", e);
        return null;
    }
};

const Proceedbuypage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { product, quantity, companyId } = location.state || {};

    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState('');
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [newAddress, setNewAddress] = useState({
        name: '',
        phonenumber: '',
        housename: '',
        district: '',
        city: '',
        state: '',
        pincode: '',
        country: '',
        type: ''
    });
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [addressError, setAddressError] = useState('');
    const [currentTab, setCurrentTab] = useState('order');
    const [paymentMethod, setPaymentMethod] = useState('creditCard');
    const [paymentDetails, setPaymentDetails] = useState({
        upiId: 'test@upi',
        cardDetails: {
            number: '4242 4242 4242 4242',
            name: 'Test User',
            expiry: '12/25',
            cvv: '123'
        }
    });
    const [userId, setUserId] = useState(null);

    // Calculate total price
    const totalPrice = product ? (product.price * quantity).toFixed(2) : 0;

    useEffect(() => {
        if (!product || !quantity) {
            navigate('/main');
        }

        // Get user ID from token
        const token = localStorage.getItem('token');
        if (token) {
            const decoded = decodeJWT(token);
            setUserId(decoded.id);
        }

        fetchAddresses();
    }, [navigate, product, quantity]);

    const handleNewAddressChange = (e) => {
        const { name, value } = e.target;
        setNewAddress(prev => ({ ...prev, [name]: value }));
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:3001/api/addAddress', newAddress, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if(res.status==201){
                alert('added successfully')
            }
            
            if (res.data.success) {
                setShowAddressForm(false);
                fetchAddresses();
                setNewAddress({
                    name: '',
                    phonenumber: '',
                    housename: '',
                    district: '',
                    city: '',
                    state: '',
                    pincode: '',
                    country: '',
                    type: ''
                });
            }
        } catch (error) {
            console.error("Add address error:", error);
            setAddressError("Failed to add address.");
        }
    };

    const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setPaymentError('');

    try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('Not authenticated');
        if (!userId) throw new Error('User information not available');
        if (!selectedAddress) throw new Error('Please select a delivery address');
        if (!product?._id || !quantity) throw new Error('Invalid product selection');
        if (!companyId) throw new Error('Seller information missing');

        // Generate unique IDs
        const paymentId = `PAY_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const orderId = `ORD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Prepare the complete order payload
        const orderPayload = {
            userId: userId,  // Send as string
            productId: product._id,  // Send as string
            farmerId: companyId,  // Send as string
            productName: product.name,
            productImage: product.thumbnail || product.images?.[0] || '',
            priceAtOrder: product.price,
            quantity: quantity,
            totalAmount: parseFloat(totalPrice),
            paymentMethod: paymentMethod,
            paymentId: paymentId,
            orderId: orderId,
            deliveryAddress: {
                name: selectedAddress.name,
                housename: selectedAddress.housename,
                district: selectedAddress.district,
                city: selectedAddress.city,
                state: selectedAddress.state,
                pincode: selectedAddress.pincode,
                country: selectedAddress.country,
                phonenumber: selectedAddress.phonenumber
            },
            status: 'Pending'
        };

        console.log('Submitting order:', orderPayload); // Debug log

        const response = await axios.post(
            'http://localhost:3001/api/createOrder',
            orderPayload,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Handle successful order creation
        if (response.data.success) {
            navigate('/paymentconfirm', {
                state: {
                    orderId: response.data.order._id,
                    orderDetails: {
                        productName: product.name,
                        quantity: quantity,
                        totalAmount: totalPrice,
                        deliveryAddress: selectedAddress,
                        expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                    },
                    paymentMethod: paymentMethod
                },
                replace: true
            });
        } else {
            throw new Error(response.data.message || 'Order creation failed');
        }

    } catch (error) {
        console.error("Order creation error:", error);
        setPaymentError(error.response?.data?.message || error.message || 'Failed to create order. Please try again.');
        
        // Scroll to error message
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    } finally {
        setIsProcessing(false);
    }
};

    const handlePaymentMethodChange = (method) => {
        setPaymentMethod(method);
    };

    const handleCardDetailsChange = (e) => {
        const { name, value } = e.target;
        setPaymentDetails(prev => ({
            ...prev,
            cardDetails: { ...prev.cardDetails, [name]: value }
        }));
    };

    const handleUpiIdChange = (e) => {
        setPaymentDetails(prev => ({ ...prev, upiId: e.target.value }));
    };

    const fetchAddresses = async () => {
        setLoadingAddresses(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:3001/api/getAddresses', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data.success) {
                setAddresses(res.data.data);
                if (res.data.data.length > 0 && !selectedAddress) {
                    setSelectedAddress(res.data.data[0]);
                }
            }
        } catch (error) {
            console.error("Fetch address error:", error);
            setAddressError("Failed to load addresses.");
        } finally {
            setLoadingAddresses(false);
        }
    };

    const handleTabChange = (tab) => {
        setCurrentTab(tab);
    };

    const handleAddNewAddress = () => {
        setShowAddressForm(!showAddressForm);
        setAddressError('');
        setNewAddress({
            name: '', phonenumber: '', housename: '', district: '',
            city: '', state: '', pincode: '', country: '', type: ''
        });
    };

    const handleProceedToPayment = () => {
        setCurrentTab('payment');
    };

    const handleGoBack = () => {
        navigate(-1);
    };

    if (!product || !quantity) {
        return (
            <div className="proceed-buy-page">
                <div className="error-message">No product selected. Redirecting...</div>
            </div>
        );
    }

    return (
        <div className="proceed-buy-page-container"> {/* New container for full width */}
            <div className="proceed-buy-navbar">
                <div className="navbar-left">
                    <button onClick={handleGoBack} className="back-button">
                        <IoArrowBack size={24} />
                    </button>
                    <span className="logo">AgroSphere</span>
                </div>
            </div>
            <div className="proceed-buy-page">
                <div className="tab-navigation">
                    <button
                        className={currentTab === 'order' ? 'active' : ''}
                        onClick={() => handleTabChange('order')}
                    >
                        Order Summary
                    </button>
                    <button
                        className={currentTab === 'address' ? 'active' : ''}
                        onClick={() => handleTabChange('address')}
                    >
                        Delivery Address
                    </button>
                    <button
                        className={currentTab === 'payment' ? 'active' : ''}
                        onClick={() => handleTabChange('payment')}
                    >
                        Payment
                    </button>
                </div>

                <div className="tab-content">
                    {currentTab === 'order' && (
                        <div className="order-summary-section">
                            <h2>Order Summary</h2>
                            <div className="product-details">
                                <img src={product.thumbnail || product.images?.[0]} alt={product.name} />
                                <div className="info">
                                    <h3>{product.name}</h3>
                                    <p>Quantity: {quantity}</p>
                                    <p>Price per item: ${product.price?.toFixed(2)}</p>
                                    <p className="total-price">Total: ${totalPrice}</p>
                                </div>
                            </div>
                            <button className="proceed-button" onClick={() => handleTabChange('address')}>
                                Proceed to Address
                            </button>
                        </div>
                    )}

                    {currentTab === 'address' && (
                        <div className="address-section">
                            <h2>Delivery Address</h2>
                            {loadingAddresses ? (
                                <p>Loading addresses...</p>
                            ) : addresses.length > 0 ? (
                                <div className="address-list">
                                    {addresses.map((address) => (
                                        <div
                                            key={address._id}
                                            className={`address-card ${selectedAddress?._id === address._id ? 'selected' : ''}`}
                                            onClick={() => setSelectedAddress(address)}
                                        >
                                            <p><strong>{address.name}</strong> ({address.type})</p>
                                            <p>{address.housename}, {address.city}</p>
                                            <p>{address.district}, {address.state} - {address.pincode}</p>
                                            <p>{address.country}</p>
                                            <p>Phone: {address.phonenumber}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p>No addresses found. Please add a new address.</p>
                            )}

                            {addressError && <p className="error-message">{addressError}</p>}

                            <button className="add-new-address-button" onClick={handleAddNewAddress}>
                                {showAddressForm ? 'Cancel Add Address' : 'Add New Address'}
                            </button>

                            {showAddressForm && (
                                <form onSubmit={handleAddAddress} className="address-form">
                                    <h3>Add New Address</h3>
                                    <input type="text" name="name" placeholder="Full Name" value={newAddress.name} onChange={handleNewAddressChange} required />
                                    <input type="text" name="phonenumber" placeholder="Phone Number" value={newAddress.phonenumber} onChange={handleNewAddressChange} required />
                                    <input type="text" name="housename" placeholder="House Name/Street" value={newAddress.housename} onChange={handleNewAddressChange} required />
                                    <input type="text" name="district" placeholder="District" value={newAddress.district} onChange={handleNewAddressChange} required />
                                    <input type="text" name="city" placeholder="City" value={newAddress.city} onChange={handleNewAddressChange} required />
                                    <input type="text" name="state" placeholder="State" value={newAddress.state} onChange={handleNewAddressChange} required />
                                    <input type="text" name="pincode" placeholder="Pincode" value={newAddress.pincode} onChange={handleNewAddressChange} required />
                                    <input type="text" name="country" placeholder="Country" value={newAddress.country} onChange={handleNewAddressChange} required />
                                    <select name="type" value={newAddress.type} onChange={handleNewAddressChange} required>
                                        <option value="">Select Address Type</option>
                                        <option value="Home">Home</option>
                                        <option value="Work">Work</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <button type="submit" className="submit-button">Save Address</button>
                                </form>
                            )}
                            {selectedAddress && !showAddressForm && ( // Only show proceed button if an address is selected and form is not open
                                <button
                                    className="proceed-button"
                                    onClick={handleProceedToPayment}
                                    disabled={!selectedAddress}
                                >
                                    Proceed to Payment
                                </button>
                            )}
                        </div>
                    )}

                    {currentTab === 'payment' && (
                        <div className="payment-section">
                            <h2>Payment Details</h2>
                            <div className="payment-methods">
                                <button
                                    className={paymentMethod === 'creditCard' ? 'active' : ''}
                                    onClick={() => handlePaymentMethodChange('creditCard')}
                                >
                                    Credit/Debit Card
                                </button>
                                <button
                                    className={paymentMethod === 'upi' ? 'active' : ''}
                                    onClick={() => handlePaymentMethodChange('upi')}
                                >
                                    UPI
                                </button>
                                <button
                                    className={paymentMethod === 'cod' ? 'active' : ''}
                                    onClick={() => handlePaymentMethodChange('cod')}
                                >
                                    Cash on Delivery
                                </button>
                            </div>

                            <form onSubmit={handlePaymentSubmit} className="payment-form">
                                {paymentMethod === 'creditCard' && (
                                    <div className="card-details">
                                        <input
                                            type="text"
                                            name="number"
                                            placeholder="Card Number"
                                            value={paymentDetails.cardDetails.number}
                                            onChange={handleCardDetailsChange}
                                            required
                                        />
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="Cardholder Name"
                                            value={paymentDetails.cardDetails.name}
                                            onChange={handleCardDetailsChange}
                                            required
                                        />
                                        <div className="expiry-cvv">
                                            <input
                                                type="text"
                                                name="expiry"
                                                placeholder="MM/YY"
                                                value={paymentDetails.cardDetails.expiry}
                                                onChange={handleCardDetailsChange}
                                                required
                                            />
                                            <input
                                                type="text"
                                                name="cvv"
                                                placeholder="CVV"
                                                value={paymentDetails.cardDetails.cvv}
                                                onChange={handleCardDetailsChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === 'upi' && (
                                    <div className="upi-details">
                                        <input
                                            type="text"
                                            name="upiId"
                                            placeholder="Enter UPI ID"
                                            value={paymentDetails.upiId}
                                            onChange={handleUpiIdChange}
                                            required
                                        />
                                    </div>
                                )}

                                {paymentMethod === 'cod' && (
                                    <div className="cod-details">
                                        <p>You will pay cash upon delivery.</p>
                                    </div>
                                )}

                                {paymentError && <p className="error-message">{paymentError}</p>}
                                <button type="submit" className="pay-now-button" disabled={isProcessing}>
                                    {isProcessing ? 'Processing...' : `Pay Now ($${totalPrice})`}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Proceedbuypage;