import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Main-Home/Pricing.css";
import BuilderNavbar from "./BuilderNavbar";
import api from "../../services/api";

const BuilderPricing = () => {
    const navigate = useNavigate();
    const [pricingPlans, setPricingPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPricing = async () => {
            setLoading(true);
            try {
                const res = await api.getMainHomePricing();
                if (res.success) setPricingPlans(res.data);
            } catch (error) {
                console.error("Error fetching pricing:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPricing();
    }, []);

    return (
        <div className="pricing-page">
            <BuilderNavbar />
            
            <header className="pricing-header">
                <h1>Flexible <span>Pricing Plans</span></h1>
                <p>Choose the plan that best fits your design needs and scale your architectural projects today.</p>
            </header>

            <main className="plans-grid">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', gridColumn: '1/-1' }}>Loading plans...</div>
                ) : pricingPlans.length > 0 ? (
                    pricingPlans.map(plan => (
                        <div key={plan._id || plan.id} className={`plan-card ${plan.popular ? "popular-plan" : ""}`}>
                            {plan.popular && <span className="popular-badge">MOST POPULAR</span>}
                            <div className="plan-name">{plan.name}</div>
                            
                            <div className="plan-price">
                                <span className="currency">₹</span>
                                <span className="amount">{plan.price}</span>
                                <span className="period">/ {plan.duration}</span>
                            </div>

                            <p className="plan-description">
                                Optimized for {plan.name.toLowerCase()} design workflows and small-scale visualizations.
                            </p>

                            <ul className="plan-features">
                                {(plan.features || []).map((feature, index) => (
                                    <li key={index}><i className="fa-solid fa-check"></i> {feature}</li>
                                ))}
                            </ul>

                            <button className={`plan-btn ${plan.popular ? "btn-popular" : ""}`} onClick={() => navigate("/login")}>
                                Get Started
                            </button>
                        </div>
                    ))
                ) : (
                    <div style={{ padding: '60px', textAlign: 'center', width: '100%', gridColumn: '1/-1' }}>No pricing plans found.</div>
                )}
            </main>
        </div>
    );
};

export default BuilderPricing;
