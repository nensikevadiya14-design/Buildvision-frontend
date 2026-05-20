import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GlobalNavbar from "./GlobalNavbar";
import api from "../../services/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Pricing.css";

const Pricing = () => {
    const [isYearly, setIsYearly] = useState(false);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const handleSubscribe = async (plan) => {
        try {
            const res = await api.subscribeToPlan(plan._id || plan.id);
            if (res.success) {
                toast.success(`Welcome to ${plan.name}! Pro status activated.`);
                setTimeout(() => navigate("/userprofile"), 2000);
            }
        } catch (error) {
            toast.error("Login to subscribe to a plan");
            navigate("/login");
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        setLoading(true);
        try {
            const res = await api.getMainHomePricing();
            if (res.success) {
                setPlans(res.data);
            }
        } catch (error) {
            console.error("Error fetching pricing plans:", error);
            toast.error("Failed to load pricing plans");
        } finally {
            setLoading(false);
        }
    };

    const getPlanPrice = (plan) => {
        if (isYearly) {
            // Apply 30% discount for yearly billing
            return Math.floor(plan.price * 0.7);
        }
        return plan.price;
    };

    return (
        <div className="pricing-page">
            <GlobalNavbar />
            
            <header className="pricing-header">
                <h1>Simple, Transparent Pricing</h1>
                <p>Choose the plan that's right for your vision. Scale as you grow.</p>
                
                <div className="billing-toggle-container">
                    <span className={!isYearly ? "active-billing" : ""}>Monthly</span>
                    <label className="toggle-switch">
                        <input 
                            type="checkbox" 
                            checked={isYearly} 
                            onChange={() => setIsYearly(!isYearly)} 
                        />
                        <span className="slider round"></span>
                    </label>
                    <span className={isYearly ? "active-billing" : ""}>Yearly <span className="save-badge">Save 30%</span></span>
                </div>
            </header>

            <main className="plans-grid">
                {loading ? (
                    <p style={{ textAlign: 'center', gridColumn: '1/-1', padding: '40px' }}>Loading plans...</p>
                ) : plans.length > 0 ? (
                    plans.map((plan, index) => (
                        <div key={plan._id || index} className={`plan-card ${(plan.isPopular || plan.popular) ? "popular-plan" : ""}`}>
                            {(plan.isPopular || plan.popular) && <div className="popular-badge">MOST POPULAR</div>}
                            <div className="plan-name">{plan.name}</div>
                            <div className="plan-price">
                                <span className="currency">$</span>
                                <span className="amount">{getPlanPrice(plan)}</span>
                                <span className="period">{plan.period || '/mo'}</span>
                            </div>
                            <p className="plan-description">{plan.description || 'Perfect plan for your needs.'}</p>
                            
                            <ul className="plan-features">
                                {plan.features.map((feature, i) => (
                                    <li key={i}>
                                        <i className="fa-solid fa-circle-check"></i> {feature}
                                    </li>
                                ))}
                            </ul>

                            <button 
                                className={`plan-btn ${(plan.isPopular || plan.popular) ? "btn-popular" : ""}`}
                                onClick={() => handleSubscribe(plan)}
                            >
                                {plan.buttonText || 'Get Started'}
                            </button>
                        </div>
                    ))
                ) : <p style={{ textAlign: 'center', gridColumn: '1/-1', padding: '40px' }}>No pricing plans available.</p>}
            </main>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default Pricing;
