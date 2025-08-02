import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiEdit } from 'react-icons/fi';
import '../css/sellerpage.scss';
import { FaPlus, FaBuilding, FaBoxOpen, FaHome } from 'react-icons/fa';
import { toast } from 'react-toastify';

const SellerPage = () => {
  const [company, setCompany] = useState(null);
  const [products, setProducts] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        navigate('/login');
        return;
      }

      setLoading(true);
      setFetchError(null);

      try {
        const headers = { Authorization: `Bearer ${token}` };
        let fetchedCompany = null;

        // Fetch Company Details
        try {
          const compRes = await axios.get('http://localhost:3001/api/getCompany', { headers });
          fetchedCompany = compRes.data.company;
          setCompany(fetchedCompany);

          // Show ban warning if company is banned
          if (fetchedCompany?.isBanned) {
            const remainingDays = getRemainingDays(fetchedCompany.banEndDate);
            toast.error(
              `Warning: ${fetchedCompany.banMessage} (${remainingDays} days remaining)`,
              { 
                autoClose: false,
                toastId: 'ban-warning' // Prevent duplicate toasts
              }
            );
          }
        } catch (companyErr) {
          if (companyErr.response?.status === 404) {
            setCompany(null);
          } else {
            console.warn("Company fetch error:", companyErr);
            setFetchError("Failed to load company data.");
          }
        }

        // Only fetch products if company exists and isn't banned
        if (fetchedCompany && !fetchedCompany.isBanned) {
          try {
            const prodRes = await axios.get('http://localhost:3001/api/getProducts', { headers });
            const productList = prodRes.data.products || [];
            setProducts(productList);

            const counts = productList.reduce((acc, product) => {
              if (product?.category) {
                const cat = product.category.trim().toLowerCase();
                acc[cat] = (acc[cat] || 0) + 1;
              }
              return acc;
            }, {});
            setCategoryCounts(counts);
          } catch (productErr) {
            console.warn("Product fetch error:", productErr);
            setProducts([]);
            setCategoryCounts({});
          }
        } else {
          setProducts([]);
          setCategoryCounts({});
        }

      } catch (err) {
        console.error("Fetch error:", err);
        if (err.response?.status === 401) {
          localStorage.clear();
          navigate('/login');
        } else {
          setFetchError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, navigate]);

  const getRemainingDays = (banEndDate) => {
    if (!banEndDate) return 0;
    const end = new Date(banEndDate);
    const now = new Date();
    return Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return <div className="loading">Loading Seller Dashboard...</div>;
  }

  if (fetchError) {
    return (
      <div className="error-message-full">
        <p>{fetchError}</p>
        <button onClick={() => window.location.reload()} className="primary-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="seller-page">
      {/* Navbar */}
      <div className="seller-navbar">
        <div className="navbar-container">
          <div className="logo">AgroSphere</div>
          <div className="nav-buttons">
            <button className="nav-btn home-btn" onClick={() => navigate('/main')}>
              <FaHome style={{ marginRight: '8px' }} /> Home
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="seller-page-content">
        {/* COMPANY SECTION */}
        <div className="seller-card company-card">
          <h3><FaBuilding style={{ marginRight: '10px' }} /> Company Details</h3>
          {company ? (
            <div className="company-info">
              <p><strong>Name:</strong> {company.companyName}</p>
              <p><strong>Location:</strong> {company.place}, {company.district}, {company.state}</p>
              <p><strong>Pincode:</strong> {company.pincode}</p>
              <p><strong>Country:</strong> {company.country}</p>
              {company.isBanned && (
                <div className="ban-warning">
                  <p className="warning-text">
                    {company.banMessage} ({getRemainingDays(company.banEndDate)} days remaining)
                  </p>
                </div>
              )}
              <div className="action-buttons">
                <button 
                  className="primary-btn" 
                  onClick={() => navigate('/editcompany')}
                  disabled={company?.isBanned}
                >
                  <FiEdit className="iiicon" />
                  <label>Edit Company</label>
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>No company details found. Please add your company information.</p>
              <div className="action-buttons">
                <button className="primary-btn" onClick={() => navigate('/addCompany')}>
                  <FaPlus style={{ marginRight: '8px' }} /> Add Company
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PRODUCT SECTION */}
        <div className="seller-card product-card">
          <div className="section-header">
            <h3><FaBoxOpen style={{ marginRight: '10px' }} /> My Products</h3>
            <button
              className="primary-btn"
              onClick={() => navigate('/addProduct')}
              disabled={!company || company?.isBanned}
              title={
                !company ? "Add company details first" : 
                company.isBanned ? "Cannot add products while banned" : 
                "Add a new product"
              }
            >
              <FaPlus style={{ marginRight: '8px' }} /> Add Product
            </button>
          </div>

          {products.length === 0 ? (
            <div className="empty-state">
              {company ? (
                company.isBanned ? (
                  <p>Your account is currently restricted. You cannot manage products.</p>
                ) : (
                  <p>You haven't listed any products yet. Click "Add Product" to start selling!</p>
                )
              ) : (
                <p>No products can be displayed without company details.</p>
              )}
            </div>
          ) : (
            <>
              {company?.isBanned ? (
                <div className="ban-notice">
                  <p>Your products are currently unavailable due to account restrictions.</p>
                </div>
              ) : (
                <div className="category-summary">
                  <h4>Categories & Counts:</h4>
                  <ul>
                    {Object.entries(categoryCounts).map(([cat, count]) => (
                      <li key={cat}>
                        <strong>{cat.charAt(0).toUpperCase() + cat.slice(1)}</strong>: {count}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerPage;