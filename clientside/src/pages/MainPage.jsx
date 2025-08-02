import '../css/mainpage.scss';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSearch } from 'react-icons/fa';
import { FiHome, FiPackage, FiPlayCircle } from 'react-icons/fi';

const MainPage = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [role, setRole] = useState(null);
    const [buyingProductId, setBuyingProductId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    navigate('/login');
                    return;
                }

                const storedRole = localStorage.getItem('role');
                setRole(storedRole);

                const endpoint = storedRole === 'farmer'? 'getAllOtherProducts': 'getAllProducts';

                const response = await axios.get(`http://localhost:3001/api/${endpoint}`, {
                    headers: {
                        Authorization: `Bearer ${token}`.trim(),
                    },
                });

                setProducts(response.data.products);
                setFilteredProducts(response.data.products);
                setLoading(false);
            } catch (err) {
                console.error('API Error:', err);

                if (err.response?.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('role');
                    navigate('/login');
                } else {
                    setError(err.response?.data?.msg || err.message || 'Failed to fetch products');
                }
                setLoading(false);
            }
        };
        fetchProducts();
    }, [navigate]);

    useEffect(() => {
        let results = products;

        if (searchTerm) {
            results = results.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (selectedCategory) {
            results = results.filter(product =>
                product.category === selectedCategory
            );
        }

        setFilteredProducts(results);
    }, [searchTerm, selectedCategory, products]);

    const handleBuy = (productId) => {
        setBuyingProductId(productId);
        setTimeout(() => {
            console.log(`Initiating purchase for product ${productId}`);
            setBuyingProductId(null);
            navigate(`/buy/${productId}`);
        }, 1500);
    };

    const getQuantityUnit = (category) => {
        switch (category) {
            case 'Vegetables':
            case 'Fruits':
            case 'Grains':
            case 'Pulses':
            case 'Spices':
            case 'Oil Seeds':
            case 'Herbs':
            case 'Others':
                return 'Kg';
            case 'Dairy':
            case 'Honey':
                return 'L';
            case 'Eggs':
                return 'units';
            default:
                return '';
        }
    };

    const BuyNowLoader = () => {
        return (
            <div className="buy-now-loader">
                <div className="block"></div>
                <div className="block"></div>
                <div className="block"></div>
                <div className="block"></div>
            </div>
        );
    };

    if (loading) {
        return <div className="loading">Loading products...</div>;
    }

    if (error) {
        return (
            <div className="error">
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>Try Again</button>
                <button onClick={() => navigate('/login')}>Go to Login</button>
            </div>
        );
    }

    return (
        <div>
            <div className="main-container">
                <div className="navbbar">
                    <div className="nav-container">
                        <div className="logo">AgroSphere</div>

                        <div className="search-filter-container">
                            <div className="search-box">
                                <FaSearch className="search-icon" />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="category-filter">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                >
                                    <option value="">All Categories</option>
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
                        </div>

                        <div className="user-actions">
                            {role === 'farmer' && (
                                <button className="seller-btn" onClick={() => navigate("/sellerPage")}>
                                    <FiPackage className="nav-icon" />
                                    <span>Seller Page</span>
                                </button>
                            )}
                            <div className="profile-icon" onClick={() => navigate("/profile")}>
                                <FaUserCircle />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="products-section">
                    <h2 className="section-title">
                        {role === 'farmer' ? "Available Products" : "Available Products"}
                    </h2>

                    {filteredProducts.length === 0 ? (
                        <div className="no-products">
                            {products.length === 0
                                ? "No products available at the moment."
                                : "No products match your search criteria."}
                        </div>
                    ) : (
                        <div className="products-grid">
                            {filteredProducts.map(product => (
                                <div key={product._id} className="product-card">
                                    <div className="product-image">
                                        {product.thumbnail ? (
                                            <img src={product.thumbnail} alt={product.name} />
                                        ) : (
                                            <div className="no-image">No Image</div>
                                        )}
                                    </div>
                                    <div className="product-info">
                                        <h3 className="product-name">{product.name}</h3>
                                        <p className="product-price">Rs. {product.price.toFixed(2)}</p>
                                        <p className="product-meta">Available: {product.quantity} {getQuantityUnit(product.category)}</p>
                                        <p className="product-meta">Category: {product.category}</p>
                                        <button
                                            className="buy-btn"
                                            onClick={() => handleBuy(product._id)}
                                            disabled={buyingProductId === product._id} // Only disable the clicked button
                                        >
                                            {buyingProductId === product._id ? <BuyNowLoader /> : "Buy Now"}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MainPage;