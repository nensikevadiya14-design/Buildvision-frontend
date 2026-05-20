import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Main-Home/Templates.css";
import BuilderNavbar from "./BuilderNavbar";
import api from "../../services/api";

const BuilderTemplates = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("All");
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);

    const categories = ["All", "Living Room", "Bedroom", "Kitchen"];

    const handleUseTemplate = (template) => {
        // Direct to editor with template parameter
        navigate(`/editor?template=${encodeURIComponent(template.category)}`);
        toast.info(`Opening ${template.name} for design...`);
    };

    useEffect(() => {
        const fetchTemplates = async () => {
            setLoading(true);
            try {
                const res = await api.getMainHomeTemplates();
                if (res.success) setTemplates(res.data);
            } catch (error) {
                console.error("Error fetching templates:", error);
                toast.error("Failed to load templates");
            } finally {
                setLoading(false);
            }
        };
        fetchTemplates();
    }, []);

    const filteredTemplates = filter === "All" 
        ? templates 
        : templates.filter(t => t.category === filter);

    return (
        <div className="templates-page">
            <BuilderNavbar />
            
            <header className="templates-header">
                <div className="templates-header-content">
                    <h1>Ready-to-Use <span>Templates</span></h1>
                    <p className="subtitle">Select a professionally designed space to start your 3D customization journey.</p>
                </div>
                <div className="template-filters">
                    {categories.map(cat => (
                        <button key={cat} className={`filter-btn ${filter === cat ? "active" : ""}`} onClick={() => setFilter(cat)}>{cat}</button>
                    ))}
                </div>
            </header>

            <main className="templates-grid-container">
                <div className="templates-grid">
                    {loading ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px', fontSize: '1.2rem', color: '#666' }}>
                            <div className="loader" style={{margin: '0 auto 20px'}}></div>
                            Loading templates...
                        </div>
                    ) : filteredTemplates.length > 0 ? (
                        filteredTemplates.map(template => (
                            <div key={template._id || template.id} className="template-card-enhanced">
                                <div className="template-image-box">
                                    <img src={template.image} alt={template.name} />
                                    <div className="template-cat-badge">{template.category}</div>
                                </div>
                                <div className="template-content-box">
                                    <div className="template-meta">
                                        <span className="rating">⭐ {template.rating || "4.8"}</span>
                                    </div>
                                    <h3>{template.name}</h3>
                                    <p>{template.description || "Professionally curated space layout optimized for 3D walkthroughs and material customization."}</p>
                                    <button 
                                        className="use-template-btn" 
                                        onClick={() => handleUseTemplate(template)}
                                    >
                                        USE THIS TEMPLATE
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px', color: '#666' }}>
                            <i className="fa-solid fa-magnifying-glass" style={{fontSize: '3rem', opacity: 0.2, marginBottom: '20px'}}></i>
                            <p>No templates found in this category.</p>
                        </div>
                    )}
                </div>
            </main>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default BuilderTemplates;
