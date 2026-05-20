import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./home.css";
import api from "../services/api";
import logoImg from '../assets/iamge/logo.png';
import houseImg from "../assets/iamge/design.jpeg";
import img1 from "../assets/iamge/download (8).jpg";
import img2 from "../assets/iamge/download (9).jpg";
import img3 from "../assets/iamge/WALL ART.jpg";
import img5 from "../assets/iamge/abour-1.jpeg";
import line from "../assets/iamge/line.png";
import img6 from "../assets/iamge/AI has been revolutionizing the way we think about 3D models_ (2).jpg";
import img7 from "../assets/iamge/download (17).jpg";
import img8 from "../assets/iamge/abour-1.jpeg";
import img4 from "../assets/iamge/project/building.jpg";
import img9 from "../assets/iamge/project/LakeView_Residency.jpeg";
import img10 from "../assets/iamge/project/CityNest Towers.jpg";
import img11 from "../assets/iamge/project/CoralBay Residency.jpg";
import img12 from "../assets/iamge/project/download (10).jpg";
import img13 from "../assets/iamge/project/download (11).jpg";
import img14 from "../assets/iamge/project/PalmView Villas.jpg";
import img15 from "../assets/iamge/IMG_4943.JPG.jpeg";
import img16 from "../assets/templ/livingroom.jpeg"
const Home = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(0);
    const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

    const heroImages = [img8, img16, img15];

    const stepsData = [
        {
            title: "Builder Uploads Project",
            description: "Experience your future home in stunning 3D before it’s built. Our advanced visualization engine transforms simple floor plans into immersive, realistic spaces — allowing you to explore every room, angle, and detail with confidence.",
            image: img4,
        },
        {
            title: "Choose Home",
            description: "Browse through a curated selection of premium architectural projects. Find the perfect floor plan that matches your lifestyle and spatial requirements.",
            image: img12,
        },
        {
            title: "Customize in 3D",
            description: "Unleash your creativity with our real-time 3D styling tools. Experiment with textures, colors, and lighting to see your personal touch come to life instantly.",
            image: img6,
        },
        {
            title: "Share with Builder",
            description: "Bridge the gap between vision and reality. Save your personalized design and export high-fidelity renders to share directly with your construction team.",
            image: img1,
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentStep((prev) => (prev + 1) % stepsData.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [stepsData.length]);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentHeroSlide((prev) => (prev + 1) % heroImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [heroImages.length]);

    return (
        <div className="page">

            {/* NAVBAR */}

            <header className="navbar">
                <div className="project-logo">
                    <img src={logoImg} alt="BuildVision" />
                    <span>BuildVision</span>
                </div>
                <nav className="menu">
                    <Link className="active" to="/">Home</Link>
                    <Link to="/about">About</Link>
                    <Link to="/how_We_work">How we work</Link>
                    <Link to="/project">Project view</Link>
                    <Link to="/contact">Contact</Link>
                </nav>

                <button
                    className="nav-btn"
                    onClick={() => navigate("/login")}
                >
                    Design Now
                </button>
            </header>


            {/* HERO */}

            <section
                className="hero"
                style={{ backgroundImage: `url(${heroImages[currentHeroSlide]})` }}
            >

                <div className="hero-content">

                    <p className="brand">BUILDVISION</p>

                    <h1>
                        Design Your Dream Home<br />
                        Before You Move In
                    </h1>

                    <p className="desc">
                        BuildVision connects builders and buyers in one powerful 3D platform.
                    </p>

                    <button className="cta" onClick={() => navigate("/editor")}>Design Now</button>

                </div>

            </section>

            {/* ABOUT */}
            <section className="about">
                <div className="left-side">
                    <h1>About BUILDVISION ?</h1>

                    <p>
                        BuildVision is a modern 3D home design platform that bridges the gap
                        between builders and home buyers. We empower users to visualize,
                        customize, and design their dream home in a realistic 3D environment.
                    </p>

                    <p>
                        BuildVision is a modern 3D home design platform that bridges the gap between
                        builders and home buyers. We empower users to visualize, customize,and design
                        their dream home in a realistic 3D environment — and share it directly with their
                        builder for a truly collaborative experience.
                    </p>

                     <a href="#" className="explore" onClick={(e) => { e.preventDefault(); toast.info("Full story coming soon!"); }}>
                        Explore more →
                    </a>
                </div>

                <div className="collage">
                    <img src={img1} alt="" className="img img1" />
                    <img src={img2} alt="" className="img img2" />
                    <img src={img3} alt="" className="img img3" />
                    <img src={img4} alt="" className="img img4" />
                    <img src={img5} alt="" className="img img5" />
                </div>
            </section>

            {/* OFFER */}
            <section className="offer-section">
                <div className="decor-line">
                    <img src={line} alt="decor" />
                </div>

                <h2 className="section-title">What We Offer.</h2>

                <div className="offer-grid">
                    <div className="offer-card">
                        <div className="offer-info top">
                             <span className="line"></span>
                            <h3>3D Home Visualization</h3>
                            <a href="#" onClick={(e) => { e.preventDefault(); toast.info("Visualization details coming soon!"); }}>read more</a>
                        </div>
                        <img src={img6} alt="" />
                    </div>

                    <div className="offer-card">
                        <img src={img7} alt="" />
                        <div className="offer-info bottom">
                             <span className="line"></span>
                            <h3>Easy Customization</h3>
                            <a href="#" onClick={(e) => { e.preventDefault(); toast.info("Customization guide coming soon!"); }}>read more</a>
                        </div>
                    </div>

                    <div className="offer-card">
                        <div className="offer-info top">
                             <span className="line"></span>
                            <h3>Real-Time Collaboration</h3>
                            <a href="#" onClick={(e) => { e.preventDefault(); toast.info("Collaboration features coming soon!"); }}>read more</a>
                        </div>
                        <img src={img1} alt="" />
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="how-section">
                <h2>How BuildVision Works</h2>

                <p className="subtitle">
                    BuildVision combines technology and creativity to make home design easier for everyone.
                    Whether you’re building or buying, our tools bring your vision to life in 3D.
                </p>

                <div className="steps-nav">
                    {stepsData.map((step, index) => (
                        <span
                            key={index}
                            className={currentStep === index ? "active" : ""}
                            onClick={() => setCurrentStep(index)}
                        >
                            {step.title}
                        </span>
                    ))}
                </div>

                <div className="steps-content">
                    <div className="left">
                        <div className="step-box">
                            <span className="step-number">{String(currentStep + 1).padStart(2, '0')}</span>
                        </div>

                        <p className="step-text">
                            {stepsData[currentStep].description}
                        </p>
                    </div>

                    <div className="right">
                        <img src={stepsData[currentStep].image} alt={stepsData[currentStep].title} />
                    </div>
                </div>
            </section>
            <section className="section">


                <div className="heading-cell">
                    <h2>Explore All Projects</h2>
                    <p>
                        Discover dream homes designed, built,<br />
                        and visualized through BuildVision.
                    </p>
                </div>


                <div className="images-row">

                    <div className="left-images">
                        <img src={img12} alt="3D model" />
                        <img src={img14} alt="3D model" />
                    </div>

                    <div className="center-column">
                        <img src={img11} alt="3D model" />
                        <img src={img9} alt="3D model" />
                        <img src={img10} alt="3D model" />
                    </div>

                    <div className="right-images">
                        <img src={img4} alt="3D model" />
                        <img src={img13} alt="3D model" />
                    </div>

                </div>

            </section >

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
                         <form className="feedback-form" onSubmit={async (e) => { e.preventDefault(); const formData = new FormData(e.target); const name = formData.get('name'); const email = formData.get('email'); const message = formData.get('message'); try { await api.submitFeedback({ name, email, message }); toast.success("Thank you for your feedback!"); e.target.reset(); } catch (err) { toast.error("Failed to submit feedback. Please try again."); } }}>
                            <input type="text" name="name" placeholder="Your name " required />
                            <input type="email" name="email" placeholder="Your Email" required />
                            <textarea name="message" placeholder="Your Message" rows="3" required></textarea>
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
}

export default Home;