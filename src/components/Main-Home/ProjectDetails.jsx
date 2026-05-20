import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GlobalNavbar from "./GlobalNavbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import './ProjectDetails.css';
import api from "../../services/api";

const ProjectDetails = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [project, setProject] = useState(state?.project || state?.offer);
    const [loading, setLoading] = useState(!project);

    const getBrochure = (projectName) => {
        if (projectName === "Shree Sadan") return "/shree_Sadan.pdf";
        if (projectName === "Venus Planet") return "/venus_planet.pdf";
        if (projectName === "Lakeside Villas" || projectName === "Lakeside") return "/Casa-Lakeside_copy.pdf";
        return null;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        
        if (!project) {
            const params = new URLSearchParams(window.location.search);
            const projectId = params.get('id');
            
            if (projectId) {
                const fetchProject = async () => {
                    try {
                        const res = await api.getMainHomeProjectById(projectId);
                        if (res.success) setProject(res.data);
                    } catch (e) {
                        console.error("Failed to fetch project:", e);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchProject();
            } else {
                setLoading(false);
            }
        }
    }, [project]);

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '20px' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid #f3f3f3', borderTop: '3px solid #608c73', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <p style={{ color: '#666' }}>Fetching project details...</p>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="error-page" style={{ padding: '80px 20px', textAlign: 'center', background: '#fff', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="error-content" style={{ maxWidth: '600px' }}>
                    <i className="fa-solid fa-building-circle-exclamation" style={{ fontSize: '64px', color: '#ccc', marginBottom: '20px' }}></i>
                    <h2 style={{ fontSize: '32px', marginBottom: '10px' }}>Project Not Found</h2>
                    <p style={{ color: '#666', marginBottom: '30px', lineHeight: '1.6' }}>We couldn't find the project details. Please select a project from the home page.</p>
                    <button className="btn-design-now" onClick={() => navigate("/mainhome")} style={{ padding: '12px 30px' }}>Back to Projects</button>
                </div>
            </div>
        );
    }

    const { name, title, description, image, mainImage, location: loc, type, apartments, builderCompany, builderExperience, builderProjects, builderRating, status, facilities } = project;

    return (
        <div className="project-details-page">
            <GlobalNavbar />
            <button className="floating-back-btn" onClick={() => navigate("/mainhome")}>
                <i className="fa-solid fa-arrow-left"></i> Back to Home
            </button>
            <main className="details-container">
                <section className="details-visual">
                    <div className="main-image-wrapper">
                        <img src={mainImage || image} alt={name || title} className="main-project-image" />
                        <div className="visual-badges">
                            <span className="badge-luxury">{status || 'Ongoing'}</span>
                            <span className="badge-units">{apartments || 'LIMITED'} AVAILABLE</span>
                        </div>
                    </div>
                </section>

                <section className="details-info-content">
                    <div className="info-top">
                        <span className="category-label">PREMIUM RESIDENTIAL · PROJECT VIEW</span>
                        <h1 className="project-title-large">{name || title}</h1>
                        <p className="location-info">
                            <i className="fa-solid fa-location-dot"></i> {loc || 'Location on request'}
                        </p>
                    </div>

                    <div className="specs-grid" style={{ marginBottom: '40px' }}>
                        <div className="spec-card">
                            <label>CONFIGURATIONS</label>
                            <p>{type || 'Residential'}</p>
                        </div>
                        <div className="spec-card">
                            <label>BHK OPTIONS</label>
                            <p>{apartments || '2, 3 BHK'}</p>
                        </div>
                        <div className="spec-card">
                            <label>POSSESSION</label>
                            <p>{status || 'Ongoing'}</p>
                        </div>
                    </div>

                    <div className="description-section">
                        <h3>Project Overview</h3>
                        <p>{description || "Luxurious residential space with modern architectural elements and premium interior finishes."}</p>
                        <p>Experience lifestyle-led architecture that prioritizes natural light, ventilation, and space efficiency. Designed for modern families, this project integrates sustainable technology with premium finishes to create a sanctuary you'll love to call home.</p>
                    </div>

                    <div className="amenities-section">
                        <h3>Premium Amenities</h3>
                        <div className="amenities-list">
                            {facilities ? facilities.map((fac, i) => (
                                <div key={i} className="amenity-item">
                                    <i className="fa-solid fa-circle-check"></i> {fac}
                                </div>
                            )) : (
                                <>
                                    <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> Solar Power</div>
                                    <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> 24/7 Security</div>
                                    <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> Parking Space</div>
                                    <div className="amenity-item"><i className="fa-solid fa-circle-check"></i> Green Garden</div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="builder-firm-section" style={{ borderTop: '1px solid #eee', paddingTop: '30px', marginBottom: '40px' }}>
                        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', marginBottom: '20px' }}>Supervising Firm</h3>
                        <div className="builder-card" style={{ background: '#fcfaf7', padding: '25px', borderRadius: '15px' }}>
                            <div className="builder-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                <h4 style={{ margin: 0, fontSize: '18px', color: '#608c73' }}>{builderCompany || "Premium Urban Builders"}</h4>
                                <div className="rating" style={{ color: '#d4af37' }}>⭐ {builderRating || "4.8"}</div>
                            </div>
                            <div className="builder-stats" style={{ display: 'flex', gap: '30px' }}>
                                <div className="b-stat">
                                   <strong style={{ display: 'block' }}>{builderExperience || "12+"} Years</strong>
                                   <span style={{ fontSize: '0.75rem', color: '#999' }}>Experience</span>
                                </div>
                                <div className="b-stat">
                                   <strong style={{ display: 'block' }}>{builderProjects || "45+"}</strong>
                                   <span style={{ fontSize: '0.75rem', color: '#999' }}>Completed Projects</span>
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

export default ProjectDetails;
