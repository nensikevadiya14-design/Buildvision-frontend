import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Templates.css";
import GlobalNavbar from "./GlobalNavbar";

import api from "../../services/api";

const Templates = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("All");
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);

    const templateCategories = ["All", "Living Room", "Bedroom", "Kitchen"];

    const handleUseTemplate = (template) => {
        // Instead of userprofile, we go to the editor and pass the template category
        navigate(`/editor?template=${encodeURIComponent(template.category)}`);
    };

    useEffect(() => {
        const fetchTemplates = async () => {
            setLoading(true);
            try {
                const res = await api.getMainHomeTemplates();
                if (res.success) {
                    setTemplates(res.data);
                }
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
            <GlobalNavbar />
            
            <header className="templates-header">
                <div className="header-left">
                    <h1>Design Templates</h1>
                </div>
                <div className="template-filters">
                    {templateCategories.map(cat => (
                        <button 
                            key={cat} 
                            className={`filter-btn ${filter === cat ? "active" : ""}`}
                            onClick={() => setFilter(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </header>

            <main className="templates-grid-container">
                <div className="templates-grid">
                    {loading ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            <p>Loading templates...</p>
                        </div>
                    ) : filteredTemplates.length > 0 ? (
                        filteredTemplates.map(template => (
                            <div key={template._id || template.id} className="template-card-enhanced">
                                <div className="template-image-box">
                                    <img src={template.image} alt={template.name} />
                                    <div className="template-cat-badge">{template.category}</div>
                                </div>
                                <div className="template-content-box">
                                    <h3>{template.name}</h3>
                                    <p>{template.description}</p>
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
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                            <p>No templates found for this category.</p>
                        </div>
                    )}
                </div>
            </main>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default Templates;
