import React from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { Handshake, ClipboardList, MessageSquare } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./about.css";
import logoImg from '../assets/iamge/logo.png';
import houseImg from "../assets/iamge/IMG_4940.JPG.jpeg";
import kitchenImg from "../assets/iamge/IMG_4943.JPG.jpeg";
import designImg from "../assets/iamge/IMG_4944.jpeg";

import img1 from "../assets/team_1.jpg";
import img2 from "../assets/team_2.jpg";
import img3 from "../assets/team_3.jpg";

const Home = () => {
  const navigate = useNavigate();

  const members = [
    {
      name: "NANSI KEVADIYA",
      role: "Developer",
      skill: "Database",
      img: img1,
    },
    {
      name: "VISHWAS RAJVANSH",
      role: "Developer",
      skill: "Backend",
      img: img3,
    },
    {
      name: "AMI VAGHELA",
      role: "Developer",
      skill: "Frontend",
      img: img2,
    },
  ];

  const data = [
    {
      icon: <ClipboardList />,
      title: "WHY WORK WITH US",
      text: "Lorem ipsum dolor sit amet, consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore",
    },
    {
      icon: <Handshake />,
      title: "OFFICES IN ALL CITY",
      text: "Lorem ipsum dolor sit amet, consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore",
    },
    {
      icon: <MessageSquare />,
      title: "CLIENT RESULTS",
      text: "Lorem ipsum dolor sit amet, consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore",
    },
  ];

  return (
    <div className="page">

      {/* NAVBAR */}

      <header className="navbar">
        <div className="project-logo">
          <img src={logoImg} alt="BuildVision" />
          <span>BuildVision</span>
        </div>

        <nav className="menu">
          <Link to="/">Home</Link>
          <Link className="active" to="/about">About</Link>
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
        style={{ backgroundImage: `url(${houseImg})` }}
      >

        <div className="hero-content">

          <p className="brand">BUILDVISION</p>

          <h1>
            The Story<br />
            That Defines Us
          </h1>

          <p className="desc">
            BuildVision connects builders and buyers in one powerful 3D platform.
          </p>

           <button className="cta" onClick={() => navigate("/login")}>Get Start</button>

        </div>

      </section>

      <section className="about">

        {/* background shapes */}
        <div className="bg-right"></div>

        <div className="about-container">

          {/* image */}
          <div className="about-image">
            <img src={kitchenImg} alt="Interior Design" />
          </div>

          {/* text */}
          <div className="about-text">

            <h2>About Us</h2>

            <p>
              It all started with a vision — to make home designing
              more transparent, engaging, and collaborative. Too often,
              home buyers can’t fully visualize what their space will
              look like, and builders struggle to communicate design
              details clearly.
            </p>

            <p>
              Our platform gives users the power to explore floor plans,
              edit their homes in 3D, and communicate with builders in
              real time.
            </p>

          </div>

        </div>

      </section>

      <section className="team-section">
        <div className="team-container">
          {members.map((member, index) => (
            <div className="team-card" key={index}>
              <img src={member.img} alt={member.name} />

              <div className="team-info">
                <h3>{member.name}</h3>
                <h4>{member.role}</h4>
                <p>{member.skill}</p>

                <div className="socials">
                  <span>f</span>
                  <span>📷</span>
                  <span>in</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="why-section">
        <div className="why-container">
          {data.map((item, index) => (
            <div className="why-card" key={index}>
              <div className="icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="whychoose">

        <div className="why-container">
          <div className="arrow-line">
            <div className="arrow"></div>
            <div className="vertical-arrow"></div>
          </div>

          {/* LEFT TEXT */}
          <div className="why-text">

            <h2>
              Why choose <span>BUILDVISION</span> ?
            </h2>

            <p>
              BuildVision is a modern 3D home design platform that bridges the gap
              between builders and home buyers. We empower users to visualize,
              customize, and design their dream home in a realistic 3D environment
              — and share it directly with their builder for a truly collaborative
              experience.
            </p>

          </div>

          {/* RIGHT IMAGE */}
          <div className="why-image">
            <img src={designImg} alt="Interior Design" />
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
                         <form className="feedback-form" onSubmit={(e) => { e.preventDefault(); toast.success("Feedback sent! We will get back to you soon."); }}>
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
}

export default Home;