import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./StepsIntro.css";
import bgImage from "../assets/iamge/design.jpeg";
import api from "../services/api";

const StepsIntro = () => {
  const navigate = useNavigate();
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSteps = async () => {
      try {
        const res = await api.getMainHomeSteps();
        if (res.success) {
          setSteps(res.data);
        }
      } catch (error) {
        console.error("Error fetching steps:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSteps();
  }, []);

  const handleStart = () => {
    navigate("/Mainhome");
  };

  return (
    <div
      className="intro-container"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="overlay"></div>

      {/* Close Button */}
      <div className="close-btn" onClick={() => navigate("/Mainhome")}>✕</div>

      <h1 className="intro-title">
        3 Steps for your 1st Design in 2 Minutes
      </h1>

      <p className="intro-subtitle">
        There will be a <span className="highlight">welcome gift</span> in the end for you to celebrate your first design~
      </p>

      <div className="steps">
        {loading ? (
          <p style={{ color: "white" }}>Loading steps...</p>
        ) : (
          steps.map((step, index) => (
            <div key={step._id || index} className="step-card">
              <img src={step.image || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80"} alt={step.title} className="step-img" />
              <h3><b>Step {step.stepNumber || index + 1}</b> | {step.title}</h3>
            </div>
          ))
        )}
      </div>

      <button className="start-btn" onClick={handleStart}>
        Start Designing
      </button>
    </div>
  );
};

export default StepsIntro;