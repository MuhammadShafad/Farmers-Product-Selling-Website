import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../css/addproduct.scss';
import '../css/toastify.css';
import { useNavigate } from 'react-router-dom';
import { FaHome } from 'react-icons/fa';
import { FiEdit } from 'react-icons/fi';

const AddProduct = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        price: '',
        description: '',
        quantity: '',
        thumbnail: "",
        images: []
    });

    const [thumbnailPreview, setThumbnailPreview] = useState(null);
    const [imagesPreview, setImagesPreview] = useState([]);

    const convertBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleThumbnailChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const base64 = await convertBase64(file);
            setFormData((prevData) => ({
                ...prevData,
                thumbnail: base64,
            }));
            setThumbnailPreview(URL.createObjectURL(file));
        }
    };

    const handleImagesChange = async (e) => {
        const files = Array.from(e.target.files);
        const base64Images = await Promise.all(files.map(convertBase64));
        setFormData((prevData) => ({
            ...prevData,
            images: base64Images,
        }));
        setImagesPreview(files.map((file) => URL.createObjectURL(file)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        let unit = "unit";

        const category = formData.category.toLowerCase();
        if (["fruits", "vegetables", "grains", "pulses", "spices", "oil seeds", "herbs", "others"].includes(category)) {
            unit = "kg";
        } else if (["dairy", "eggs", "honey"].includes(category)) {
            unit = category === "eggs" ? "dozen" : "litre";
        }

        const dataToSend = { ...formData, unit };

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post("http://localhost:3001/api/addProduct", dataToSend,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (res.status === 201) {
                toast.success("Product added successfully!");
                setFormData({
                    name: '',
                    category: '',
                    price: '',
                    description: '',
                    quantity: '',
                    thumbnail: "",
                    images: []
                });
                setThumbnailPreview(null);
                setImagesPreview([]);
                setTimeout(() => navigate('/sellerPage'), 100);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Error adding product");
        }
    };

    const handleBack=()=>{
        navigate('/sellerPage')
    }

    return (
        <div className="add-product-container">
            <div className='blabla'>
                <form onSubmit={handleSubmit} className="add-product-form">
                    <h2 className="title">Add Product</h2>
                    <div className="form-field">
                        <label>Product Name:</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="input"
                        />
                    </div>

                    <div className="form-field">
                        <label>Category:</label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                            className="inputt"
                        >
                            <option value="" disabled>Select Category</option>
                            <option value="Fruits">Fruits</option>
                            <option value="Vegetables">Vegetables</option>
                            <option value="Grains">Grains</option>
                            <option value="Pulses">Pulses</option>
                            <option value="Dairy">Dairy</option>
                            <option value="Eggs">Eggs</option>
                            <option value="Honey">Honey</option>
                            <option value="Spices">Spices</option>
                            <option value="Oil Seeds">Oil Seeds</option>
                            <option value="Herbs">Herbs</option>
                            <option value="Others">Others</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label>Price (₹):</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            required
                            className="input"
                        />
                    </div>

                    <div className="form-field">
                        <label>Description:</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            className="input"
                        />
                    </div>

                    <div className="form-field">
                        <label>Quantity:</label>
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            required
                            className="input"
                        />
                    </div>

                    <div className="form-field">
                        <label>Thumbnail Image:</label>
                        <input
                            type="file"
                            name="thumbnail"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                            required
                            className="file-input"
                        />
                        {thumbnailPreview && (
                            <div className="image-preview">
                                <img src={thumbnailPreview} alt="Thumbnail Preview" />
                            </div>
                        )}
                    </div>

                    <div className="form-field">
                        <label>Product Images:</label>
                        <input
                            type="file"
                            name="images"
                            accept="image/*"
                            multiple
                            onChange={handleImagesChange}
                            required
                            className="file-input"
                        />
                        {imagesPreview.length > 0 && (
                            <div className="image-previews">
                                {imagesPreview.map((img, index) => (
                                    <div key={index} className="image-preview">
                                        <img src={img} alt={`Product Preview ${index + 1}`} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="submit-btn">
                            Add Product
                        </button>
                        <button type='submit' className='submittt-btn' onClick={handleBack}>
                        <label>Go Back</label>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProduct;