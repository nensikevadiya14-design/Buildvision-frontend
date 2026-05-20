import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import './Project.css';
import logoImg from '../../assets/iamge/logo.png';
import modelOverlayImg from '../../assets/iamge/3d_model.png';
import { Search } from "lucide-react";
import api from "../../services/api";

const ProjectBlock = ({ isReverse, project }) => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <section className={`project-block ${isReverse ? 'reverse' : ''}`}>
      <div className="project-images">
        <img src={project.mainImage || project.image} alt="Project Main" className="main-img" />
        <img src={project.overlayImage || modelOverlayImg} alt="Interior Design" className="overlay-img" />
      </div>
      <div className="project-info">
        <div className="info-tabs">
          <button
            className={activeTab === 'overview' ? 'active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            overview
          </button>
          <button
            className={activeTab === 'builder' ? 'active' : ''}
            onClick={() => setActiveTab('builder')}
          >
            builder
          </button>
        </div>

        {activeTab === 'overview' ? (
          <>
            <ul className="details-list">
              <li><strong>Project Name:</strong> {project.name}</li>
              <li><strong>Project Type:</strong> {project.type}</li>
              <li><strong>Location:</strong> {project.location}</li>
              <li><strong>Total Floors:</strong> {project.floors || "N/A"}</li>
              <li><strong>Apartment Types:</strong> {project.apartments || project.options || project.type}</li>
            </ul>
            <p className="project-text">{project.description}</p>
          </>
        ) : (
          <>
            <ul className="details-list">
              <li><strong>Builder Company:</strong> {project.builderCompany || "Professional Builders"}</li>
              <li><strong>Experience:</strong> {project.builderExperience || "10+ Years"}</li>
              <li><strong>Rating:</strong> {project.builderRating || "4.5"}/5</li>
              <li><strong>Status:</strong> {project.status === 'ongoing' ? "Ongoing" : project.status === 'completed' ? "Completed" : "Upcoming"}</li>
              <li><strong>Projects Done:</strong> {project.builderProjects || "20+"}</li>
            </ul>
            <p className="project-text">Dedicated to crafting premium urban spaces that blend modern aesthetics with structural excellence.</p>
          </>
        )}
      </div>
    </section>
  );
};

const Project = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ name: '', email: '', message: '' });
  const navigate = useNavigate();

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
        const res = await api.submitFeedback(feedback);
        if (res.success) {
            toast.success("Feedback received! Thank you.");
            setFeedback({ name: '', email: '', message: '' });
        }
    } catch (error) {
        toast.error("Failed to send feedback. Please try again.");
    }
  };

  useEffect(() => {
    const fetchProjects = async () => {
        setLoading(true);
        try {
            const res = await api.getMainHomeProjects();
            if (res.success) {
                setProjects(res.data);
            }
        } catch (error) {
            console.error("Error fetching projects:", error);
            toast.error("Failed to load projects");
        } finally {
            setLoading(false);
        }
    };
    fetchProjects();
  }, []);

  return (
    <div className="project-page">
      {/* Navigation */}
      <header className="navbar">
        <div className="project-logo">
          <img src={logoImg} alt="BuildVision" />
          <span>BuildVision</span>
        </div>

        <nav className="menu">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/how_We_work">How we work</Link>
          <Link className="active" to="/project">Project view</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <button
          className="nav-btn"
          onClick={() => navigate("/login")}
        >
          Design Now
        </button>
      </header>

      {/* Hero Section */}
      <header className="hero-section">
        <p className="hero-subtitle">BuildVision</p>
        <h1 className="hero-title">Ongoing & Completed Projects</h1>
        <p className="hero-desc">Built with passion and purpose</p>
      </header>

      {/* Projects Content */}
      <main className="projects-container">
        {loading ? (
             <p style={{ textAlign: 'center', padding: '40px' }}>Loading project views...</p>
        ) : projects.length > 0 ? (
            projects.map((project, index) => (
                <ProjectBlock
                    key={project._id || index}
                    isReverse={index % 2 !== 0}
                    project={project}
                />
            ))
        ) : (
            <p style={{ textAlign: 'center', padding: '40px' }}>No projects available for viewing.</p>
        )}

        <div className="show-more-container">
          <button className="nav-btn" onClick={() => navigate("/login")}>show more project</button>
        </div>
      </main>

       {/* TESTIMONIALS SECTION */}
            <section className="testimonials-section">
                <div className="test-header">
                    <p className="test-label">CLIENT FEEDBACK</p>
                    <h2>Testimonial.</h2>
                </div>

                <div className="test-grid">
                    <div className="test-card">
                        <span className="quote-mark">“</span>
                        <p className="quote-text">
                            I designed my apartment exactly the way I imagined — from colors to furniture!
                            <br /><br />
                            BuildVision made it so simple and realistic, I could share my final 3D layout with my builder in just one click
                        </p>
                        <div className="test-author">
                            <div className="avatar"></div>
                            <div className="author-info">
                                <h4>Priya Shah</h4>
                                <p>— Home Buyer</p>
                            </div>
                        </div>
                    </div>

                    <div className="test-card">
                        <span className="quote-mark">“</span>
                        <p className="quote-text">
                            I designed my apartment exactly the way I imagined — from colors to furniture!
                            <br /><br />
                            BuildVision made it so simple and realistic, I could share my final 3D layout with my builder in just one click
                        </p>
                        <div className="test-author">
                            <div className="avatar"></div>
                            <div className="author-info">
                                <h4>Riya Patel</h4>
                                <p>— Home Buyer</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer-section">
                <div className="footer-container">
                    <div className="footer-col col-brand">
                        <h3 className="footer-logo">BUILDVISION</h3>
                        <p>Nulla vitae cursus quam, nec ultricies nibh. Quisque tristique lorem in diam laoreet ac.</p>
                        <div className="social-icons">
                            <Search className="search-icon" />
                            <span className="icon">f</span>
                            <span className="icon">ig</span>
                            <span className="icon">in</span>
                            <span className="icon">x</span>
                        </div>
                    </div>

                    <div className="footer-col col-contact">
                        <h3>CONTACT US</h3>
                        <div className="contact-item">
                            <h4>Address :</h4>
                            <p>8500 Lorem Street, Chicago, IL, 55030</p>
                        </div>
                        <div className="contact-item">
                            <h4>Call Us :</h4>
                            <p>(123) 456-78-90</p>
                        </div>
                        <div className="contact-item">
                            <h4>Email :</h4>
                            <p>example@gmail.com</p>
                        </div>
                    </div>

                     <div className="footer-col col-feedback">
                        <h3>FEEDBACK</h3>
                        <form className="feedback-form" onSubmit={handleFeedbackSubmit}>
                            <input 
                                type="text" 
                                placeholder="Your name " 
                                value={feedback.name}
                                onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                                required 
                            />
                            <input 
                                type="email" 
                                placeholder="Your Email" 
                                value={feedback.email}
                                onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
                                required 
                            />
                            <textarea 
                                placeholder="Your Message" 
                                rows="3" 
                                value={feedback.message}
                                onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
                                required
                            ></textarea>
                            <button type="submit" className="feedback-btn">SEND FEEDBACK</button>
                        </form>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p><span>© dico</span> 2024. All Rights Reserved.</p>
                </div>
            </footer>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default Project;