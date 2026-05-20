import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import './contact.css';
import logoImg from '../assets/iamge/logo.png';
import phoneImage from '../assets/minimalist_mobile_view.png';
import studioDesk from '../assets/iamge/download (8).jpg';
import api from "../services/api";

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    country: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.submitFeedback(formData);
      if (res.success) {
        toast.success("Message sent successfully!");
        setFormData({ name: '', email: '', country: '', message: '' });
      } else {
        toast.error(res.message || "Failed to send message.");
      }
    } catch (error) {
      console.error("Error submitting contact form:", error);
      toast.error("An error occurred. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      {/* NAVBAR */}
      <header className="navbar dark">
        <div className="project-log">
          <img src={logoImg} alt="BuildVision" style={{ width: '32px', height: '32px' }} />
          <span>BuildVision</span>
        </div>
        <nav className="menu">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/how_We_work">How we work</Link>
          <Link to="/project">Project view</Link>
          <Link className="active" to="/contact">Contact</Link>
        </nav>

        <button
          className="nav-btn"
          onClick={() => navigate("/login")}
        >
          Design Now
        </button>
      </header>

      {/* Main Studio Section */}
      <section className="studio-section">
        <div className="studio-image-container">
          <img src={studioDesk} alt="Studio Desk" />
        </div>
        <div className="studio-content">
          <header className="studio-header">
            <h1>Contact the studio</h1>
          </header>
          <div className="studio-info">
            <p>Email: support@buildvision.com</p>
            <p>We help you design your dream home digitally.</p>
            <p>Contact us for interior & architecture planning.</p>
          </div>
          <button className="discovery-call-btn" onClick={() => toast.info("Booking system coming soon!")}>Book Discovery Call</button>

          <form className="contact-form-main" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Country</label>
              <input type="text" value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} />
            </div>
            <div className="form-group">
              <label>How can I help?</label>
              <textarea rows="4" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required></textarea>
            </div>
            <button type="submit" className="send-btn-main" disabled={loading}>{loading ? "Sending..." : "Send"}</button>
          </form>
        </div>
      </section>

      {/* How to work with Nutmeg */}
      <section className="how-work-section">
        <h2>How to work with BuildVision</h2>
        <div className="process-steps">
          <div className="step-item">
            <div className="step-circle">→</div>
            Discuss Your Idea
          </div>
          <div className="step-item">
            <div className="step-circle">→</div>
            Select Design Style
          </div>
          <div className="step-item">
            <div className="step-circle">→</div>
            Get 3D Visualization
          </div>
          <div className="step-item">
            <div className="step-circle">→</div>
            Start Your Project
          </div>
        </div>
      </section>

      {/* Service & Pricing Guide Section */}
      <section className="service-guide-section">
        <div className="guide-content">
          <h2 style={{ fontStyle: 'italic' }}>Download BuildVision Design Guide</h2>
          <p>Planning your dream home?</p>
          <p>Download our free interior design guide with modern layout ideas and inspiration.</p>
          <p>Enter your details below and receive the guide instantly.</p>

          <p style={{ fontSize: '12px', marginTop: '10px' }}>
            The guide will be sent to your email as a PDF. Please check your inbox.
          </p>

          <form className="guide-form" onSubmit={(e) => e.preventDefault()}>
            <div className="guide-form-inputs">
              <input type="text" placeholder="First Name" />
              <input type="email" placeholder="Email Address" />
            </div>
            <button type="submit" className="guide-send-btn" onClick={() => toast.success("Guide sent to your email!")}>Download Guide</button>
            <p className="guide-disclaimer">
              By signing up you agree to join my mailing list. I'll never sell your details. From time to time I'll send you useful + original content written by me.
            </p>
          </form>
        </div>
        <div className="guide-image">
          <div className="bg-shape"></div>
          <img src={phoneImage} alt="Mobile Guide Mockup" className="phone-mockup" />
        </div>
      </section>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default Contact;