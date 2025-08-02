import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../css/buypage.scss';

const Buypage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [mainImage, setMainImage] = useState('');
    const [quantity, setQuantity] = useState(2); // Add quantity state
    const [maxQuantity, setMaxQuantity] = useState(0); // Add max quantity state

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('Authentication token not found. Please log in.');
                    setLoading(false);
                    return;
                }
                const res = await axios.get(`http://localhost:3001/api/getProductById/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setProduct(res.data);
                setMaxQuantity(res.data.quantity); // Set max quantity from product data
                if (res.data.thumbnail) {
                    setMainImage(res.data.thumbnail);
                } else if (res.data.images && res.data.images.length > 0) {
                    setMainImage(res.data.images[0]);
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Error fetching product');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Add quantity handler functions
    const handleQuantityChange = (e) => {
        let value = parseInt(e.target.value);
        if (isNaN(value)) value = 2;
        value = Math.max(2, Math.min(value, maxQuantity));
        setQuantity(value);
    };

    const handleIncrement = () => {
        if (quantity < maxQuantity) {
            setQuantity(quantity + 1);
        }
    };

    const handleDecrement = () => {
        if (quantity > 2) {
            setQuantity(quantity - 1);
        }
    };

    if (loading) return <div className="buypage-container loading">Loading product details...</div>;
    if (error) return <div className="buypage-container error-message">{error}</div>;
    if (!product) return <div className="buypage-container">Product not found.</div>;

    const allImages = [product.thumbnail, ...(product.images || [])].filter(Boolean);

    const handlegonext = () => {
        navigate('/proceedbuy', { state: { product, quantity, companyId: product.companyID, } });
    };

    return (
        <div>
            <div className="nnavbar">
                <div className="nnavbar-container">
                    <div className="logo">AgroSphere</div>
                    <div className="nnav-right">
                        <button
                            className="cancel-button"
                            onClick={() => navigate('/main')}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
            <div className='whww'>
                <div className="product-details-wrapper">
                    <div className="product-image-gallery">
                        <div className="main-image-display">
                            <img src={mainImage} alt={product.name} />
                        </div>
                        {allImages.length > 0 && (
                            <div className="thumbnail-strip">
                                {allImages.map((imgSrc, index) => (
                                    <img
                                        key={index}
                                        src={imgSrc}
                                        alt={`${product.name} thumbnail ${index + 1}`}
                                        className={`thumbnail-item ${mainImage === imgSrc ? 'active' : ''}`}
                                        onClick={() => setMainImage(imgSrc)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="product-info-section">
                        <h1 className="product-name">{product.name}</h1>
                        <p className="product-price">₹{product.price.toFixed(2)}</p>
                        <p className="product-availability">Availability: {product.quantity > 0 ? `${product.quantity} ${product.unit || 'units'} in stock` : 'Out of Stock'}</p>
                        <p className="product-category">Category: {product.category}</p>
                        <div className="product-description-container">
                            <h3>Product Description</h3>
                            <p className="product-description">{product.description}</p>
                        </div>
                        {/* Add Quantity Selector */}
                        <div className="quantity-selector">
                            <label>Quantity ({product.unit || 'units'}):</label>
                            <div className="quantity-controls">
                                <button
                                    className="quantity-btn"
                                    onClick={handleDecrement}
                                    disabled={quantity <= 2}
                                >
                                    -
                                </button>
                                <input
                                    type="number"
                                    min="2"
                                    max={maxQuantity}
                                    value={quantity}
                                    onChange={handleQuantityChange}
                                    className="quantity-input"
                                />
                                <button className="quantity-btn" onClick={handleIncrement} disabled={quantity >= maxQuantity}
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <div className="action-buttons-container">
                            <button className="buy-now-button" disabled={product.quantity <= 0} onClick={handlegonext}>
                                Proceed to Buy
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Buypage;