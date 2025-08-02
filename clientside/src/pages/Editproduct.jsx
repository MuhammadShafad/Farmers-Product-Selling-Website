import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiPlus, FiX, FiChevronLeft, FiUpload } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../css/editproduct.scss';

const Editproduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState({
        name: '',
        description: '',
        price: '',
        quantity: '',
        unit: 'kg',
        category: '',
        thumbnail: '',
        images: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const thumbnailInputRef = useRef(null);
    const additionalImagesInputRef = useRef(null);

    const categories = [
        "Fruits", "Vegetables", "Grains", "Pulses", "Dairy",
        "Eggs", "Honey", "Spices", "Oil Seeds", "Herbs", "Others"
    ];

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`http://localhost:3001/api/getProduct/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProduct(response.data);
                setLoading(false);
            } catch (error) {
                setError(error.response?.data?.message || error.message);
                setLoading(false);
                toast.error('Failed to load product');
            }
        };
        fetchProduct();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProduct(prev => ({ ...prev, [name]: value }));
    };

    const handleThumbnailUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please upload an image file for the thumbnail.');
            return;
        }

        const formData = new FormData();
        formData.append('thumbnail', file);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:3001/api/uploadImage', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            setProduct(prev => ({ ...prev, thumbnail: response.data.url }));
            toast.success('Thumbnail uploaded!');
        } catch (uploadError) {
            console.error('Thumbnail upload error:', uploadError);
            toast.error('Failed to upload thumbnail.');
        }
    };

    const handleAdditionalImagesUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const imageFiles = files.filter(file => file.type.startsWith('image/'));
        if (imageFiles.length !== files.length) {
            toast.error('Only image files are allowed for additional images.');
            return;
        }

        const formData = new FormData();
        imageFiles.forEach(file => {
            formData.append('images', file);
        });

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:3001/api/uploadMultipleImages', formData, {
                headers: {
                    'Content-Type': 'multipart/form-type',
                    Authorization: `Bearer ${token}`
                }
            });
            setProduct(prev => ({ ...prev, images: [...prev.images, ...response.data.urls] }));
            toast.success('Additional images uploaded!');
        } catch (uploadError) {
            console.error('Additional images upload error:', uploadError);
            toast.error('Failed to upload additional images.');
        }
    };

    const handleImageRemove = (index) => {
        setProduct(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const handleClearThumbnail = () => {
        setProduct(prev => ({ ...prev, thumbnail: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:3001/api/updateProduct/${id}`, product, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Product updated successfully');
            navigate(-1);
        } catch (error) {
            setError(error.response?.data?.message || error.message);
            toast.error('Failed to update product');
        }
    };

    if (loading) return <div className="loading-spinner">Loading...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="edit-product-container"> {/* New container for full page */}
            <nav className="navbar">
                <div className="navbar-brand">
                    AgroSphere
                </div>
                <button onClick={() => navigate(-1)} className="back-button">
                    <FiChevronLeft /> Back
                </button>
            </nav>

            <div className="edit-product-page">
                <div className="edit-product-header">
                    <h1>Edit Product Details</h1>
                </div>

                <form onSubmit={handleSubmit} className="edit-product-content">
                    <div className="form-card basic-info-card">
                        <h2>Basic Information</h2>
                        <div className="form-group">
                            <label htmlFor="name">Product Name</label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={product.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={product.description}
                                onChange={handleChange}
                                rows="4"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="price">Price</label>
                                <input
                                    id="price"
                                    type="number"
                                    name="price"
                                    value={product.price}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="quantity">Quantity</label>
                                <input
                                    id="quantity"
                                    type="number"
                                    name="quantity"
                                    value={product.quantity}
                                    onChange={handleChange}
                                    min="0"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="unit">Unit</label>
                                <select
                                    id="unit"
                                    name="unit"
                                    value={product.unit}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="kg">kg</option>
                                    <option value="g">g</option>
                                    <option value="l">l</option>
                                    <option value="ml">ml</option>
                                    <option value="piece">piece</option>
                                    <option value="packet">packet</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="category">Category</label>
                            <select
                                id="category"
                                name="category"
                                value={product.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>Select Category</option>
                                {categories.map((cat, index) => (
                                    <option key={index} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-card image-card">
                        <h2>Product Images</h2>
                        <div className="form-group">
                            <label>Thumbnail Image</label>
                            <div className="file-input-wrapper">
                                <input
                                    type="file"
                                    ref={thumbnailInputRef}
                                    onChange={handleThumbnailUpload}
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => thumbnailInputRef.current.click()}
                                    className="upload-button"
                                >
                                    <FiUpload /> {product.thumbnail ? 'Change Thumbnail' : 'Upload Thumbnail'}
                                </button>
                                {product.thumbnail && (
                                    <button
                                        type="button"
                                        onClick={handleClearThumbnail}
                                        className="clear-thumbnail-btn"
                                    >
                                        <FiX /> Clear
                                    </button>
                                )}
                            </div>
                            {product.thumbnail && (
                                <div className="image-preview">
                                    <img src={product.thumbnail} alt="Thumbnail preview" />
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Additional Images</label>
                            <div className="file-input-wrapper">
                                <input
                                    type="file"
                                    ref={additionalImagesInputRef}
                                    onChange={handleAdditionalImagesUpload}
                                    accept="image/*"
                                    multiple
                                    style={{ display: 'none' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => additionalImagesInputRef.current.click()}
                                    className="upload-button"
                                >
                                    <FiPlus /> Add More Images
                                </button>
                            </div>

                            <div className="image-list">
                                {product.images.map((img, index) => (
                                    <div key={index} className="image-item">
                                        <img src={img} alt={`Product ${index + 1}`} />
                                        <button
                                            type="button"
                                            onClick={() => handleImageRemove(index)}
                                            className="remove-image-btn"
                                        >
                                            <FiX />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="submit" className="save-btn">
                                Save Changes
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Editproduct;