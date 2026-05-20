import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./UserProjects.css";
import GlobalNavbar from "./GlobalNavbar";
import api from "../../services/api";

const UserProjects = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const projectLabel = location.state?.projectLabel || "My Project";
    const [filter, setFilter] = useState("All");
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const categories = ["All", "1BHK", "2BHK", "3BHK", "4BHK", "5BHK"];

    useEffect(() => {
        const fetchUserProjects = async () => {
            setLoading(true);
            try {
                const res = await api.getBudgets();
                if (res.success) {
                    setProjects(res.data);
                }
            } catch (error) {
                console.error("Error fetching user projects:", error);
                toast.error("Failed to load your projects");
            } finally {
                setLoading(false);
            }
        };
        fetchUserProjects();
    }, []);

    const filteredProjects = filter === "All" 
        ? projects 
        : projects.filter(p => {
            const lowFilter = filter.toLowerCase();
            return (p.style?.toLowerCase() === lowFilter) || 
                   (p.title?.toLowerCase().includes(lowFilter));
        });

    const handleContinueDesign = (project) => {
        // For now, we go to the editor. 
        navigate("/editor");
        toast.info(`Opening ${project.title}...`);
    };

    const handleDeleteProject = async (projectId) => {
        if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
        
        try {
            const res = await api.deleteBudget(projectId);
            if (res.success) {
                setProjects(projects.filter(p => p._id !== projectId));
                toast.success("Project deleted successfully");
            } else {
                toast.error(res.message || "Failed to delete project");
            }
        } catch (error) {
            console.error("Error deleting project:", error);
            toast.error("An error occurred while deleting the project");
        }
    };

    return (
        <div className="user-projects-page">
            <GlobalNavbar projectLabel={projectLabel} />
            
            <header className="projects-header">
                <div className="header-left">
                    <h1>{projectLabel}s</h1>
                </div>
                <div className="projects-filters">
                    {categories.map(cat => (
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

            <main className="projects-grid-container">
                <div className="projects-grid">
                    {loading ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px' }}>
                            <div className="loader"></div>
                            <p style={{ marginTop: '20px', color: '#666' }}>Fetching your designs...</p>
                        </div>
                    ) : filteredProjects.length > 0 ? (
                        filteredProjects.map(project => (
                            <div key={project._id || project.id} className="project-card-template">
                                <div className="project-image-box">
                                    <img 
                                        src={project.img || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"} 
                                        alt={project.title} 
                                    />
                                    <div className="project-progress-overlay">
                                        <div className="progress-track">
                                            <div className="progress-fill" style={{ width: `${project.progress}%` }}></div>
                                        </div>
                                        <span>{project.progress}% Complete</span>
                                    </div>
                                </div>
                                <div className="project-content-box">
                                    <div className="project-meta-top">
                                        <span className="project-tag-status">{project.tag || "Draft"}</span>
                                        <span className="project-rooms">{project.rooms} Rooms</span>
                                    </div>
                                    <h3>{project.title}</h3>
                                    <p>{project.description || "No description provided for this design."}</p>
                                </div>
                                <div className="project-footer">
                                    <div className="project-actions">
                                        <button 
                                            className="continue-btn" 
                                            onClick={() => handleContinueDesign(project)}
                                        >
                                            EDIT DESIGN
                                        </button>
                                        <button 
                                            className="delete-btn" 
                                            onClick={() => handleDeleteProject(project._id)}
                                        >
                                            <i className="fa-solid fa-trash-can" style={{marginRight: '8px'}}></i>
                                            DELETE
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-projects">
                            <i className="fa-solid fa-folder-open"></i>
                            <p>No projects found in this category.</p>
                            <button className="start-new-btn" onClick={() => navigate("/editor")}>Start a New Design</button>
                        </div>
                    )}
                </div>
            </main>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default UserProjects;
