import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Main-Home/mainhome.css";
import BuilderNavbar from "./BuilderNavbar";
import api from "../../services/api";

function BuilderHome() {
    const [activeTab, setActiveTab] = useState("Explore");
    const [activePlan, setActivePlan] = useState("All Plans");
    const [activeCity, setActiveCity] = useState("All Projects");
    const [searchQuery, setSearchQuery] = useState("");
    const [offers, setOffers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [userProjects, setUserProjects] = useState([]);
    const [currentOffer, setCurrentOffer] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadingUser, setLoadingUser] = useState(true);

    const getBrochure = (name) => {
        if (name === "Shree Sadan") return "/shree_Sadan.pdf";
        if (name === "Venus Planet") return "/venus_planet.pdf";
        if (name === "Lakeside Villas" || name === "Lakeside") return "/Casa-Lakeside_copy.pdf";
        return null;
    };

    useEffect(() => {
        fetchData();
    }, [activeTab, searchQuery]);

    const fetchData = async () => {
        setLoading(true);
        setLoadingUser(true);
        try {
            const [offerRes, projectRes, userProjectRes] = await Promise.all([
                api.getMainHomeOffers(),
                api.getMainHomeProjects(),
                api.getBudgets()
            ]);

            if (offerRes.success) setOffers(offerRes.data);
            if (projectRes.success) setProjects(projectRes.data);
            if (userProjectRes.success) setUserProjects(userProjectRes.data.slice(0, 6)); // Show latest 6
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Failed to load server data");
        } finally {
            setLoading(false);
            setLoadingUser(false);
        }
    };

    const handleDeleteUserProject = async (projectId) => {
        if (!window.confirm("Are you sure you want to delete this user project?")) return;

        try {
            const res = await api.deleteBudget(projectId);
            if (res.success) {
                toast.success("User project deleted successfully");
                setUserProjects(prev => prev.filter(p => (p._id || p.id) !== projectId));
            } else {
                toast.error(res.message || "Failed to delete project");
            }
        } catch (error) {
            console.error("Error deleting project:", error);
            toast.error("An error occurred while deleting the project");
        }
    };

    const handleDeleteProject = async (projectId) => {
        if (!window.confirm("Are you sure you want to delete this project?")) return;

        try {
            const res = await api.deleteMainHomeProject(projectId);
            if (res.success) {
                toast.success("Project deleted successfully");
                setProjects(projects.filter(p => (p._id || p.id) !== projectId));
            } else {
                toast.error(res.message || "Failed to delete project");
            }
        } catch (error) {
            console.error("Error deleting project:", error);
            toast.error("An error occurred while deleting the project");
        }
    };

    useEffect(() => {
        if (offers.length > 0) {
            const timer = setInterval(() => {
                setCurrentOffer((prev) => (prev + 1) % offers.length);
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [offers.length]);

    const navigate = useNavigate();

    return (
        <div className="main-home-container">
            <BuilderNavbar profileLink="/builder" projectLabel="User Project" />
            
            <section className="offers-section">
                <div className="offer-slider">
                    {loading ? (
                        <div className="offer-slide active" style={{ display:'flex', alignItems:'center', justifyContent:'center'}}>
                            <p>Loading amazing offers...</p>
                        </div>
                    ) : offers.length > 0 ? (
                        offers.map((offer, index) => (
                            <div
                                key={offer._id || offer.id}
                                className={`offer-slide ${index === currentOffer ? "active" : ""}`}
                                style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${offer.image})` }}
                            >
                                <div className="offer-content">
                                    <span className="offer-badge" style={{ backgroundColor: offer.color }}>SPECIAL OFFER</span>
                                    <h2>{offer.title}</h2>
                                    <p>{offer.description}</p>
                                    <button 
                                        className="offer-btn" 
                                        onClick={() => navigate("/builder-project-details", { state: { offer } })}
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-offers">
                            <p>No offers available at the moment.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* USER PROJECTS SECTION */}
            <section className="projects-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h2 className="section-title" style={{ border: 'none', margin: 0 }}>Recent User Submissions</h2>
                    <button className="view-btn" onClick={() => navigate("/builder-projects")} style={{ color: '#c1a17b', background: 'transparent', fontWeight: 600 }}>
                        View All Submissions →
                    </button>
                </div>
                {loadingUser ? (
                    <div className="loading-projects">
                        <p>Loading user design submissions...</p>
                    </div>
                ) : userProjects.length > 0 ? (
                    <div className="projects-grid">
                        {userProjects.map((project, index) => (
                            <div key={project._id || index} className="project-card" onClick={() => navigate("/builder-projects", { state: { project } })}>
                                <div className="project-image-container">
                                    <img src={project.img || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"} alt={project.title} className="project-image" />
                                    <div className="location-overlay">
                                        <span>CLIENT DESIGN</span>
                                    </div>
                                </div>
                                <div className="project-info-home">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                        <h4>{project.title}</h4>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                            <button 
                                                className="card-design-btn" 
                                                onClick={(e) => { e.stopPropagation(); navigate("/editor"); }}
                                                title="Review Design"
                                            >
                                                <i className="fa-solid fa-eye"></i>
                                            </button>
                                            <button 
                                                className="card-delete-btn" 
                                                onClick={(e) => { e.stopPropagation(); handleDeleteUserProject(project._id || project.id); }}
                                                title="Delete Submission"
                                            >
                                                <i className="fa-solid fa-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="project-tag-container">
                                        <span className="project-tag">{project.style}</span>
                                        <span className="project-tag status">{project.tag}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                     </div>
                ) : (
                    <div style={{ padding: '40px', textAlign: 'center', width: '100%', border: '1px dashed #eee', borderRadius: '20px' }}>
                        <p>No user design submissions yet.</p>
                    </div>
                )}
            </section>

            {/* FEATURED PROJECTS SECTION */}
            <section className="projects-section">
                <h2 className="section-title">Marketplace Templates</h2>
                {loading ? (
                    <div className="loading-projects">
                        <p>Loading projects...</p>
                    </div>
                ) : projects.length > 0 ? (
                    <div className="projects-grid">
                        {projects.map((project, index) => (
                            <div key={project._id || index} className="project-card" onClick={() => navigate("/builder-project-details", { state: { project } })}>
                                <div className="project-image-container">
                                    <img src={project.mainImage || project.image} alt={project.name} className="project-image" />
                                    <div className="location-overlay">
                                        <span>{project.location}</span>
                                    </div>
                                </div>
                                <div className="project-info-home">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                        <h4>{project.name}</h4>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                            {getBrochure(project.name) && (
                                                <button 
                                                    className="card-design-btn" 
                                                    style={{ backgroundColor: '#2e7d32' }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const link = document.createElement('a');
                                                        link.href = getBrochure(project.name);
                                                        link.download = getBrochure(project.name).split('/').pop();
                                                        link.click();
                                                    }}
                                                    title="Download Brochure"
                                                >
                                                    <i className="fa-solid fa-file-pdf"></i>
                                                </button>
                                            )}
                                            <button 
                                                className="card-design-btn" 
                                                onClick={(e) => { e.stopPropagation(); navigate("/editor"); }}
                                                title="Start 3D Design"
                                            >
                                                <i className="fa-solid fa-cube"></i>
                                            </button>
                                            <button 
                                                className="card-delete-btn" 
                                                onClick={(e) => { e.stopPropagation(); handleDeleteProject(project._id || project.id); }}
                                                title="Delete Project"
                                            >
                                                <i className="fa-solid fa-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="project-tag-container">
                                        <span className="project-tag">{project.type}</span>
                                        <span className="project-tag status">{project.status}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                     </div>
                ) : (
                    <div style={{ padding: '40px', textAlign: 'center', width: '100%' }}>
                        <p>No projects found matching your criteria.</p>
                    </div>
                )}
            </section>
            
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </div>
    );
}

export default BuilderHome;
