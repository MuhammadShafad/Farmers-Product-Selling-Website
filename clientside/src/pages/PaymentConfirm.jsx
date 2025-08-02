import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../css/paymentconfirm.scss';
import { FaCheckCircle, FaHome, FaShippingFast, FaCalendarAlt } from 'react-icons/fa';

const PaymentConfirm = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [animationTriggered, setAnimationTriggered] = useState(false);
    const [orderDetails, setOrderDetails] = useState(null);

    useEffect(() => {
        setAnimationTriggered(true);
        
        // Check if location.state exists and has the expected structure
        if (location.state) {
            const state = location.state;
            setOrderDetails({
                orderId: state.orderId || state.orderDetails?.orderId || `ORD${Math.floor(Math.random() * 1000000)}`,
                product: {
                    name: state.productDetails?.name || state.orderDetails?.productName || 'Product Name',
                    quantity: state.productDetails?.quantity || state.orderDetails?.quantity || 1
                },
                totalPrice: state.paymentDetails?.amount || state.orderDetails?.totalAmount || 0,
                paymentMethod: state.paymentDetails?.method || state.orderDetails?.paymentMethod || 'cashOnDelivery',
                address: {
                    name: state.deliveryDetails?.address?.name || state.orderDetails?.deliveryAddress?.name || 'Your Name',
                    housename: state.deliveryDetails?.address?.housename || state.orderDetails?.deliveryAddress?.housename || 'House/Flat No.',
                    city: state.deliveryDetails?.address?.city || state.orderDetails?.deliveryAddress?.city || 'City',
                    state: state.deliveryDetails?.address?.state || state.orderDetails?.deliveryAddress?.state || 'State',
                    pincode: state.deliveryDetails?.address?.pincode || state.orderDetails?.deliveryAddress?.pincode || 'Pincode',
                    phonenumber: state.deliveryDetails?.address?.phonenumber || state.orderDetails?.deliveryAddress?.phonenumber || 'Phone Number'
                },
                expectedDelivery: state.deliveryDetails?.expectedDelivery || 
                                state.orderDetails?.expectedDeliveryDate || 
                                new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
            });
        }
    }, [location.state]);

    const formatPaymentMethod = (method) => {
        const methods = {
            creditCard: 'Credit/Debit Card',
            upi: 'UPI',
            netBanking: 'Net Banking',
            cashOnDelivery: 'Cash on Delivery'
        };
        return methods[method] || 'N/A';
    };

    const formatDeliveryDate = (date) => {
        if (!(date instanceof Date)) {
            date = new Date(date);
        }
        return date.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (!orderDetails) {
        return (
            <div className="payment-confirm-page">
                <div className="loading-message">Loading order details...</div>
            </div>
        );
    }

    return (
        <div className="payment-confirm-page">
            <div className='qwerty'>
                <div className={`confirmation-card ${animationTriggered ? 'animate' : ''}`}>
                    <div className="status-section">
                        <div className="checkmark-animation">
                            <FaCheckCircle className="checkmark-icon" />
                        </div>
                        <h1 className="main-heading">Order Confirmed!</h1>
                        <p className="sub-heading">Thank you for your purchase.</p>
                        <p className="order-id">
                            Order ID: <strong>{orderDetails.orderId}</strong>
                        </p>
                    </div>

                    <div className="details-section">
                        <div className="details-block">
                            <h2 className="block-title">
                                <FaShippingFast className="icon" /> Delivery Information
                            </h2>
                            <div className="detail-item">
                                <span>Recipient:</span>
                                <span>{orderDetails.address.name}</span>
                            </div>
                            <div className="detail-item address-details">
                                <span>Address:</span>
                                <span>
                                    {orderDetails.address.housename},<br />
                                    {orderDetails.address.city}, {orderDetails.address.state} - {orderDetails.address.pincode}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span>Phone:</span>
                                <span>{orderDetails.address.phonenumber}</span>
                            </div>
                            <div className="detail-item expected-delivery">
                                <FaCalendarAlt className="icon" />
                                <span>Expected Delivery:</span>
                                <span>{formatDeliveryDate(orderDetails.expectedDelivery)}</span>
                            </div>
                        </div>

                        <div className="details-block">
                            <h2 className="block-title">Order Summary</h2>
                            <div className="detail-item">
                                <span>Product:</span>
                                <span>
                                    {orderDetails.product.name} × {orderDetails.product.quantity}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span>Total Paid:</span>
                                <span className="price">₹{orderDetails.totalPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="detail-item">
                                <span>Payment Method:</span>
                                <span>{formatPaymentMethod(orderDetails.paymentMethod)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="actions-section">
                        <button className="btn btn-home" onClick={() => navigate('/main')}>
                            <FaHome /> Continue Shopping
                        </button>
                        <button className="btn btn-track" onClick={() => navigate('/orders')}>
                            Track Order
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentConfirm;