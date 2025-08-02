import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/homepage.scss';
import { FaLeaf, FaHandshake, FaGlobeAmericas, FaSeedling, FaMapMarkerAlt, FaShoppingCart } from 'react-icons/fa';

const Homepage = () => {
    const navigate = useNavigate();

    const handleJoinNowClick = () => navigate('/login');

    return (
        <div className="homepage">
            {/* Hero Section */}
            <header className="hero-section">
                <div className="hero-content">
                    <h1>AgroSphere</h1>
                    <p className="tagline">LocalFarmConnect: Nationwide Farmers & Buyers Network. Bridging the Gap for Fresh Produce.</p>
                </div>
            </header>

            {/* About Section */}
            <section className="about-section common-section">
                <div className="section-content">
                    <h2>About Local Farm Connect</h2>
                    <p>
                        Local Farm Connect is an innovative, scalable web platform designed to bridge the gap between farmers and consumers across the country. We empower farmers from rural, semi-urban, and urban areas to digitally showcase their diverse agricultural produce.
                    </p>
                    <p>
                        Buyers can easily browse, filter, and connect with producers based on location, product type, and availability. Our platform promotes a direct farm-to-consumer and farm-to-business supply chain model.
                    </p>
                </div>
            </section>

            {/* Value Proposition Section */}
            <section className="value-section common-section bg-light">
                <div className="section-content">
                    <h2>Why Choose Us?</h2>
                    <div className="value-cards-grid">
                        {[
                            { icon: <FaHandshake />, title: "Direct & Fair Trade", text: "Eliminate middlemen for fair pricing and direct connections." },
                            { icon: <FaLeaf />, title: "Sustainable Practices", text: "Support eco-friendly farming and reduce food miles." },
                            { icon: <FaMapMarkerAlt />, title: "Hyperlocal Sourcing", text: "Discover fresh, seasonal produce from local farms." },
                            { icon: <FaShoppingCart />, title: "Diverse Produce", text: "Access fruits, vegetables, grains, dairy, and more." },
                            { icon: <FaSeedling />, title: "Traceable & Organic", text: "Food options traceable to their source." },
                            { icon: <FaGlobeAmericas />, title: "Enhanced Market Access", text: "Digital tools to broaden market reach." }
                        ].map((item, index) => (
                            <div className="value-card" key={index}>
                                <div className="value-icon">{item.icon}</div>
                                <h3>{item.title}</h3>
                                <p>{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <div className='abcd'>
            <section className="cta-section common-section">
                <div className="section-content text-center">
                    <h2>Ready to Join the Network?</h2>
                    <p>Experience the benefits of direct trade and fresh, local produce.</p>
                    <button className="btn-secondary cta-btn" onClick={handleJoinNowClick}>
                        Join Now
                    </button>
                </div>
            </section>
            </div>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <p>&copy; {new Date().getFullYear()} Local Farm Connect. All rights reserved.</p>
                    <p>Designed with <span role="img" aria-label="heart">❤️</span> for Sustainable Agriculture</p>
                </div>
            </footer>
        </div>
    );
};

export default Homepage;