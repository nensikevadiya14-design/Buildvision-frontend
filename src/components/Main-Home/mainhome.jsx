import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./mainhome.css";
import GlobalNavbar from "./GlobalNavbar";
import api from "../../services/api";

function Mainhome() {

    const [activeTab, setActiveTab] = useState("Explore");
    const [activePlan, setActivePlan] = useState("All Plans");
    const [activeCity, setActiveCity] = useState("All Projects");
    const [searchQuery, setSearchQuery] = useState("");
    const [offers, setOffers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [currentOffer, setCurrentOffer] = useState(0);
    const [loading, setLoading] = useState(true);
    const getBrochure = (projectName) => {
        if (projectName === "Shree Sadan") return "/shree_Sadan.pdf";
        if (projectName === "Venus Planet") return "/venus_planet.pdf";
        if (projectName === "Lakeside Villas" || projectName === "Lakeside") return "/Casa-Lakeside_copy.pdf";
        return null;
    };

    useEffect(() => {
        // Set context for GlobalNavbar on other pages
        localStorage.setItem("nav_context", "user");
        fetchData();
    }, [activeTab, searchQuery]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [offerRes, projectRes] = await Promise.all([
                api.getMainHomeOffers(),
                api.getMainHomeProjects()
            ]);

            if (offerRes.success) setOffers(offerRes.data);
            if (projectRes.success) setProjects(projectRes.data);
        } catch (error) {
            console.error("Error fetching mainhome data:", error);
            toast.error("Failed to load data from server");
        } finally {
            setLoading(false);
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
            <GlobalNavbar />
            {/* OFFERS SLIDESHOW */}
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
                                        onClick={() => navigate("/project-details", { state: { offer } })}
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

            {/* PROJECTS SECTION */}
            <section className="projects-section">
                <h2 className="section-title">Featured Projects</h2>
                {loading ? (
                    <div className="loading-projects">
                        <p>Loading projects...</p>
                    </div>
                ) : projects.length > 0 ? (
                    <div className="projects-grid">
                        {projects.map((project, index) => (
                            <div key={project._id || index} className="project-card" onClick={() => navigate("/project-details", { state: { project } })}>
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
                        ))
                     } </div>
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

export default Mainhome;
