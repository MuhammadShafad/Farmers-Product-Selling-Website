import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaSearch, FaCheck, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ProductsTable = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    category: ''
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3001/api/admin/products', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });

        console.log('First product data:', response.data.products[0]);

        if (response.data.success) {
          setProducts(response.data.products);
        } else {
          throw new Error(response.data.message || 'Failed to fetch products');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message);
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setEditFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      category: product.category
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
        `http://localhost:3001/api/admin/products/${editingProduct._id}`,
        editFormData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setProducts(products.map(product =>
        product._id === editingProduct._id ? response.data.product : product
      ));
      setEditingProduct(null);
      toast.success('Product updated successfully!');
    } catch (err) {
      console.error('Error updating product:', err);
      setError(err.response?.data?.message || 'Failed to update product');
      toast.error(err.response?.data?.message || 'Failed to update product');
    }
  };

  const handleCancelClick = () => {
    setEditingProduct(null);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteClick = (productId) => {
    setShowDeleteConfirm(productId);
  };

  const handleDeleteConfirm = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`http://localhost:3001/api/admin/products/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setProducts(products.filter(product => product._id !== productId));
        setShowDeleteConfirm(null);
        toast.success(response.data.message || 'Product deleted successfully!');
      } else {
        throw new Error(response.data.message || 'Failed to delete product');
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

  if (loading) return <div className="loading">Loading products...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="products-table-container">
      <div className="table-header">
        <h2>Product Management</h2>
        <div className="search-boyx">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="products-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Category</th>
              <th>Company</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <tr key={product._id}>
                  <td>
                    {editingProduct?._id === product._id ? (
                      <input
                        type="text"
                        name="name"
                        value={editFormData.name}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      product.name
                    )}
                  </td>
                  <td>
                    {editingProduct?._id === product._id ? (
                      <textarea
                        name="description"
                        value={editFormData.description}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      product.description
                    )}
                  </td>
                  <td>
                    {editingProduct?._id === product._id ? (
                      <input
                        type="number"
                        name="price"
                        value={editFormData.price}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      `$${product.price.toFixed(2)}`
                    )}
                  </td>
                  <td>
                    {editingProduct?._id === product._id ? (
                      <input
                        type="number"
                        name="quantity"
                        value={editFormData.quantity}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      product.quantity
                    )}
                  </td>
                  <td>
                    {editingProduct?._id === product._id ? (
                      <input
                        type="text"
                        name="category"
                        value={editFormData.category}
                        onChange={handleEditFormChange}
                      />
                    ) : (
                      product.category
                    )}
                  </td>
                  <td>
                    {product.companyName || 'N/A'}
                  </td>
                  <td className="actions">
                    {editingProduct?._id === product._id ? (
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
                          onClick={() => handleEditClick(product)}
                        >
                          <FaEdit /> Edit
                        </button>
                        {showDeleteConfirm === product._id ? (
                          <div className="delete-confirm">
                            <span>Delete?</span>
                            <button
                              className="confirm-btn"
                              onClick={() => handleDeleteConfirm(product._id)}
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
                            onClick={() => handleDeleteClick(product._id)}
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
                <td colSpan="7" className="no-products">
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductsTable;