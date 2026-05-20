
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./how_we_work.css";
import logoImg from '../assets/iamge/logo.png';
import img8 from "../assets/iamge/home.jpeg";

const HowWeWork = () => {
    const navigate = useNavigate();

    return (
        <div className="page how-we-work-page">

            {/* NAVBAR */}
            <header className="navbar">
                <div className="project-logo">
                    <img src={logoImg} alt="BuildVision" />
                    <span>BuildVision</span>
                </div>
                <nav className="menu">
                    <Link to="/">Home</Link>
                     <Link to="/about">About</Link>
                    <Link className="active" to="/how_We_work">How we work</Link>
                    <Link to="/project">Project view</Link>
                    <Link to="/contact">Contact</Link>
                </nav>

                <button
                    className="nav-btn"
                    onClick={() => navigate("/login")}
                >
                    Design now
                </button>
            </header>

            {/* HERO */}
            <section className="hero" style={{ backgroundImage: `url(${img8})` }}>
                <div className="overlay"></div>
                <div className="hero-conten">
                    <p className="bran">BUILDVISION</p>
                    <h1>Our Proven Process</h1>
                    <p className="des">Built with passion and purpose</p>
                </div>
            </section>

            {/* PROCESS SECTION */}
            <section className="process-section">
                <div className="process-left">
                    <h2>Let us show you how we drive<br />your brand to new heights</h2>
                    <p className="process-desc">
                        Qorem ipsum dolor sit amet,<br />
                        consectetur adipiscing elit. Nunc<br />
                        vulputate libero et velit interdum, ac ali
                    </p>
                    {/* Curly arrow SVG */}
                    <svg className="curly-arrow" viewBox="0 0 100 100" width="80" height="80">
                        <path d="M10,10 C 30,50 70,50 80,90" fill="none" stroke="#333" strokeWidth="2" strokeDasharray="5,5" />
                        <polyline points="70,80 80,90 90,80" fill="none" stroke="#333" strokeWidth="2" />
                    </svg>
                </div>

                <div className="process-right">
                    {/* SVG Dotted Line behind cards */}
                    <svg className="process-path" viewBox="0 0 400 800" xmlns="http://www.w3.org/2000/svg">
                        <path d="M 230 50 Q 150 250, 160 300 T 260 550 T 170 800" fill="none" stroke="#aaa" strokeWidth="2" strokeDasharray="5, 10" />
                    </svg>

                    <div className="process-card card-1">
                        <div className="card-hole"></div>
                        <div className="card-content">
                            <span className="step-num">01</span>
                            <h3>Collaborate</h3>
                            <p>Builders connect and initiate collaboration with home buyers, setting the foundation for custom dream home projects.</p>
                        </div>
                    </div>

                    <div className="process-card card-2">
                        <div className="card-hole"></div>
                        <div className="card-content">
                            <span className="step-num">02</span>
                            <h3>Upload Design & Model</h3>
                            <p>Builders easily upload their 2D floor plans and 3D architectural models to our powerful interactive platform.</p>
                        </div>
                    </div>

                    <div className="process-card card-3">
                        <div className="card-hole"></div>
                        <div className="card-content">
                            <span className="step-num">03</span>
                            <h3>Review & Customize</h3>
                            <p>Users explore the 3D models in real-time. If they want any changes, they can instantly swap materials, colors, and layout elements.</p>
                        </div>
                    </div>

                    <div className="process-card card-4">
                        <div className="card-hole"></div>
                        <div className="card-content">
                            <span className="step-num">04</span>
                            <h3>Save & Share</h3>
                            <p>Once perfectly customized, users save the final 3D model and share the exact requirements with their builder in one click.</p>
                        </div>
                    </div>

                    <p className="ready-text">Ready to be delivered!</p>
                </div>
            </section>

            {/* BUILDER COLLABORATION SECTION */}
            <section className="builder-collab-section">
                <div className="collab-container">
                    <div className="collab-text">
                        <p className="collab-label">FOR BUILDERS</p>
                        <h2>How Builders Add Projects & Collaborate</h2>
                        <p className="collab-desc">
                            We empower builders to turn 2D visions into interactive 3D realities, 
                            creating a seamless workflow from project inception to buyer approval.
                        </p>
                        
                        <div className="collab-steps">
                            <div className="collab-step">
                                <div className="step-icon">1</div>
                                <div>
                                    <h4>Create a Workspace</h4>
                                    <p>Builders set up a secure workspace and invite their clients to collaborate actively.</p>
                                </div>
                            </div>
                            <div className="collab-step">
                                <div className="step-icon">2</div>
                                <div>
                                    <h4>Upload Blueprints</h4>
                                    <p>Upload standard 2D blueprints. Our platform instantly helps convert them into base 3D models.</p>
                                </div>
                            </div>
                            <div className="collab-step">
                                <div className="step-icon">3</div>
                                <div>
                                    <h4>Set Material Options</h4>
                                    <p>Pre-configure approved materials, colors, and upgrade options for buyers to choose from.</p>
                                </div>
                            </div>
                            <div className="collab-step">
                                <div className="step-icon">4</div>
                                <div>
                                    <h4>Review & Approve</h4>
                                    <p>Receive the exact customized model from the buyer, eliminating miscommunication and change orders.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="collab-image">
                        <div className="image-placeholder">
                            {/* You can replace this later with an actual platform screenshot */}
                            <div className="mockup-header">
                                <span className="dot"></span>
                                <span className="dot"></span>
                                <span className="dot"></span>
                            </div>
                            <div className="mockup-body">
                                <h3>Builder Dashboard</h3>
                                <div className="mockup-grid">
                                    <div className="mockup-item active"></div>
                                    <div className="mockup-item"></div>
                                    <div className="mockup-item"></div>
                                    <div className="mockup-item"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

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
                             <form className="feedback-form" onSubmit={(e) => { e.preventDefault(); toast.success("Feedback sent! Thank you."); }}>
                            <input type="text" placeholder="Your name " required />
                            <input type="email" placeholder="Your Email" required />
                            <textarea placeholder="Your Message" rows="3" required></textarea>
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

export default HowWeWork;