import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Onboarding.css";
import interiorImg from "../assets/iamge/design.jpeg";

const Onboarding = () => {
  const [selected, setSelected] = useState("");
  const navigate = useNavigate();

  const options = [
    "Design a new home from scratch",
    "Share designs with family or friends",
    "Test what furniture fits in a room",
    "Learn interior design for fun or study",
    "Build a dream home or fantasy project",
  ];

   const handleContinue = () => {
    if (!selected) {
      toast.warning("Please select an option to continue.");
      return;
    }
    toast.success("Design preference saved!");
    setTimeout(() => navigate("/steps"), 1500);
  };

  return (
    <section
      className="hero"
      style={{ backgroundImage: `url(${interiorImg})` }}
    >
      {/* LEFT CONTENT */}
      <div className="left-content">
        <h1>
          Build Your <br /> Dream Space
        </h1>
        <p>Design smarter. Visualize better.</p>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <h2>What are you looking to do with BuildVision?</h2>

        <ul className="options">
          {options.map((option, index) => (
            <li
              key={index}
              className={selected === option ? "active" : ""}
              onClick={() => setSelected(option)}
            >
              {option}
            </li>
          ))}
        </ul>

         <button className="continue-btn" onClick={handleContinue}>  Continue  </button>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </section>
  );
};

export default Onboarding;