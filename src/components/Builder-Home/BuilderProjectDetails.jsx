import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../Main-Home/ProjectDetails.css";
import BuilderNavbar from "./BuilderNavbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BuilderProjectDetails = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const data = location.state?.project || location.state?.offer || null;

    const getBrochure = (projectName) => {
        if (projectName === "Shree Sadan") return "/shree_Sadan.pdf";
        if (projectName === "Venus Planet") return "/venus_planet.pdf";
        if (projectName === "Lakeside Villas" || projectName === "Lakeside") return "/Casa-Lakeside_copy.pdf";
        return null;
    };

    if (!data) {
        return (
            <div className="error-page">
                <BuilderNavbar />
                <div className="error-content">
                    <h2>Project Not Found</h2>
                    <button onClick={() => navigate("/builder-home")}>Back to Projects</button>
                </div>
            </div>
        );
    }

    const { name, title, description, image, mainImage, location: loc, type, floors, apartments, builderCompany, builderExperience, builderProjects, builderRating, price, status } = data;

    return (
        <div className="project-details-page">
            <BuilderNavbar />
            <button className="floating-back-btn" onClick={() => navigate("/builder-home")}>
                <i className="fa-solid fa-arrow-left"></i> Back to Home
            </button>
            <main className="details-container">
                <section className="details-visual">
                    <div className="main-image-wrapper">
                        <img src={mainImage || image} alt={name || title} className="main-project-image" />
                        <div className="visual-badges">
                            <span className="badge-luxury">{status || 'ongoing'}</span>
                            <span className="badge-units">{apartments || '120 Units'} AVAILABLE</span>
                        </div>
                    </div>
                </section>

                <section className="details-info-content">
                    <div className="info-top">
                        <span className="category-label">BUILDER ECOSYSTEM · PROJECT VIEW</span>
                        <h1 className="project-title-large">{name || title}</h1>
                        <p className="location-info">
                            <i className="fa-solid fa-location-dot"></i> {loc || 'Location on request'}
                        </p>
                    </div>

                    <div className="specs-grid" style={{ marginBottom: '40px' }}>
                        <div className="spec-card">
                            <label>CONFIGURATIONS</label>
                            <p>{type || '2BHK'}</p>
                        </div>
                        <div className="spec-card">
                            <label>BHK OPTIONS</label>
                            <p>{apartments || '120 Units'}</p>
                        </div>
                        <div className="spec-card">
                            <label>POSSESSION</label>
                            <p>{status || 'ongoing'}</p>
                        </div>
                    </div>

                    <div className="description-section">
                        <h3>Project Overview</h3>
                        <p>{description || "Eco-friendly residential complex with modern amenities and sustainable design."}</p>
                        <p>Experience lifestyle-led architecture that prioritizes natural light, ventilation, and space efficiency. Designed for modern families, this project integrates sustainable technology with premium finishes to create a sanctuary you'll love to call home.</p>
                    </div>

                    <div className="amenities-section">
                        <h3>Premium Amenities</h3>
                        <div className="amenities-list">
                            <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> Solar Power</div>
                            <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> 24/7 Security</div>
                            <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> Parking Space</div>
                            <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> Green Garden</div>
                        </div>
                    </div>

                    <div className="builder-firm-section" style={{ borderTop: '1px solid #eee', paddingTop: '30px', marginBottom: '40px' }}>
                        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', marginBottom: '20px' }}>Supervising Firm</h3>
                        <div className="builder-card">
                            <div className="builder-header">
                                <h4>{builderCompany || "BuildVision Builders"}</h4>
                                <div className="rating">⭐ {builderRating || 4.5}</div>
                            </div>
                            <div className="builder-stats">
                                <div className="b-stat">
                                   <strong>{builderExperience || "15+"} Years</strong>
                                   <span>Market Presence</span>
                                </div>
                                <div className="b-stat">
                                   <strong>{builderProjects || "50+"}</strong>
                                   <span>Projects Delivered</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="action-footer">
                        <button className="btn-design-now" onClick={() => navigate("/editor")}>START 3D DESIGNING</button>
                        <button className="btn-brochure" onClick={() => {
                            const url = getBrochure(name || title);
                            if (url) {
                                const link = document.createElement('a');
                                link.href = url;
                                link.download = url.split('/').pop();
                                link.click();
                                toast.success("Downloading brochure...");
                            } else {
                                toast.info("Brochure not available for this project Yet");
                            }
                        }}>DOWNLOAD BROCHURE</button>
                    </div>
                </section>
            </main>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default BuilderProjectDetails;
