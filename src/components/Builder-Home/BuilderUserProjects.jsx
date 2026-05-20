import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Main-Home/UserProjects.css";
import BuilderNavbar from "./BuilderNavbar";
import { Modal } from "../Modal";
import api from "../../services/api";

const BuilderUserProjects = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const projectLabel = location.state?.projectLabel || "User Project";
    const [filter, setFilter] = useState("All");
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [comments, setComments] = useState({});
    const [viewingBudget, setViewingBudget] = useState(null);

    const categories = ["All", "1BHK", "2BHK", "3BHK", "4BHK", "5BHK"];

    const fetchUserProjects = async () => {
        setLoading(true);
        try {
            const res = await api.getBudgets();
            if (res.success) {
                setProjects(res.data);
                const c = {};
                res.data.forEach(p => { c[p._id || p.id] = p.adminComment || ''; });
                setComments(c);
            }
        } catch (error) {
            console.error("Error fetching builder-side projects:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserProjects();
        // If coming from another page with a specific project in state, open it immediately
        if (location.state?.project) {
            setViewingBudget(location.state.project);
        }
    }, []);

    const handleDeleteProject = async (projectId) => {
        if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;

        try {
            const res = await api.deleteBudget(projectId);
            if (res.success) {
                toast.success("Project deleted successfully");
                setProjects(prev => prev.filter(p => (p._id || p.id) !== projectId));
            } else {
                toast.error(res.message || "Failed to delete project");
            }
        } catch (error) {
            console.error("Error deleting project:", error);
            toast.error("An error occurred while deleting the project");
        }
    };

    const saveComment = async (id) => {
        const proj = projects.find(p => (p._id || p.id) === id);
        if (!proj) return;
        try {
            const res = await api.updateBudget(id, { adminComment: comments[id] });
            if (res.success) {
                toast.success("Design notes saved successfully");
            } else {
                toast.error("Failed to save notes");
            }
        } catch (e) {
            toast.error("Error saving notes");
        }
    };

    const filteredProjects = filter === "All" 
        ? projects 
        : projects.filter(p => {
            const lowFilter = filter.toLowerCase();
            return (p.style?.toLowerCase() === lowFilter) || (p.title?.toLowerCase().includes(lowFilter));
        });

    return (
        <div className="user-projects-page">
            <BuilderNavbar projectLabel={projectLabel} />
            
            <header className="projects-header">
                <div className="header-left">
                    <h1>{projectLabel}s</h1>
                    <p>Manage and review the 3D design submissions and floor plans from your clients.</p>
                </div>
                <div className="projects-filters">
                    {categories.map(cat => (
                        <button key={cat} className={`filter-btn ${filter === cat ? "active" : ""}`} onClick={() => setFilter(cat)}>{cat}</button>
                    ))}
                </div>
            </header>

            <main className="projects-grid-container">
                <div className="projects-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))' }}>
                    {loading ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px' }}>Loading projects...</div>
                    ) : filteredProjects.length > 0 ? (
                        filteredProjects.map(project => (
                            <div key={project._id || project.id} className="project-card-template">
                                <div className="project-image-box">
                                    <img src={project.img || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"} alt={project.title} />
                                    <div className="project-progress-overlay">
                                        <div className="progress-track"><div className="progress-fill" style={{ width: `${project.progress}%` }}></div></div>
                                        <span>{project.progress}% Complete</span>
                                    </div>
                                </div>
                                <div className="project-content-box">
                                    <div className="project-meta-top">
                                        <span className="project-tag-status">{project.tag || "Draft"}</span>
                                        <span className="project-rooms">{project.rooms} Rooms</span>
                                        {project.budget > 0 && <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent)', marginLeft: 'auto' }}>₹{(project.budget / 100000).toFixed(2)}L</span>}
                                    </div>
                                    <h3>{project.title}</h3>
                                    <p>{project.description || "No description provided for this design."}</p>
                                    
                                    {project.items?.length > 0 && (
                                        <button 
                                            className="btn-outline btn-sm" 
                                            style={{ alignSelf: 'flex-start', margin: '5px 0 15px', padding: '6px 12px', fontSize: '10px', height: 'auto', borderStyle: 'dashed', borderRadius: '8px' }}
                                            onClick={() => setViewingBudget(project)}
                                        >
                                            <i className="fa-solid fa-eye" style={{ marginRight: '6px' }}></i> VIEW BUDGET BREAKDOWN ({project.items.length} items)
                                        </button>
                                    )}
                                    
                                    <div className="admin-audit-box" style={{ marginTop: 'auto', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                                        <label style={{ fontSize: '10px', color: '#999', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Internal Builder Note</label>
                                        <div style={{ position: 'relative' }}>
                                            <textarea 
                                                style={{ width: '100%', border: '1px solid #eee', borderRadius: '12px', padding: '12px', fontSize: '13px', minHeight: '80px', background: '#fcfcfc', color: '#555' }}
                                                value={comments[project._id || project.id] || ''} 
                                                onChange={e => setComments(c => ({...c, [project._id || project.id]: e.target.value}))} 
                                                placeholder="Add evaluation notes..." 
                                            />
                                            <button 
                                                onClick={() => saveComment(project._id || project.id)} 
                                                style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: '8px', padding: '5px 12px', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                                            >
                                                SAVE
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="project-footer">
                                    <div className="project-actions">
                                        <button className="continue-btn" onClick={() => navigate("/editor")}>REVIEW DESIGN</button>
                                        <button className="delete-btn" onClick={() => handleDeleteProject(project._id || project.id)}>
                                            <i className="fa-solid fa-trash" style={{marginRight: '8px'}}></i> DELETE
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ padding: '60px', textAlign: 'center', width: '100%' }}>No user projects found.</div>
                    )}
                </div>
            </main>
            <ToastContainer position="top-right" autoClose={3000} />

            {viewingBudget && (
                <Modal 
                    onClose={() => setViewingBudget(null)} 
                    title={`Budget Estimate: ${viewingBudget.title}`}
                >
                    <div style={{ padding: '20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
                            <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '12px' }}>
                                <div style={{ fontSize: '10px', color: '#999', fontWeight: 800, textTransform: 'uppercase', marginBottom: '5px' }}>Design Style</div>
                                <div style={{ fontWeight: 700, color: '#333' }}>{viewingBudget.style || 'Standard Interior'}</div>
                            </div>
                            <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '12px' }}>
                                <div style={{ fontSize: '10px', color: '#999', fontWeight: 800, textTransform: 'uppercase', marginBottom: '5px' }}>Total Estimate</div>
                                <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '18px' }}>₹{(viewingBudget.budget || 0).toLocaleString('en-IN')}</div>
                            </div>
                        </div>

                        <div style={{ border: '1px solid #eee', borderRadius: '16px', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '12px 15px', color: '#666' }}>Component</th>
                                        <th style={{ textAlign: 'left', padding: '12px 15px', color: '#666' }}>Category</th>
                                        <th style={{ textAlign: 'right', padding: '12px 15px', color: '#666' }}>Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(viewingBudget.items || []).map((item, idx) => (
                                        <tr key={idx} style={{ borderBottom: idx === viewingBudget.items.length - 1 ? 'none' : '1px solid #f5f5f5' }}>
                                            <td style={{ padding: '12px 15px', fontWeight: 500, color: '#333' }}>{item.name}</td>
                                            <td style={{ padding: '12px 15px', color: '#999', fontSize: '11px' }}>{item.category || 'General'}</td>
                                            <td style={{ padding: '12px 15px', textAlign: 'right', fontWeight: 600, color: '#555' }}>
                                                ₹{(item.price || 0).toLocaleString('en-IN')}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot style={{ background: '#fcfcfc', borderTop: '2px solid #eee' }}>
                                    <tr>
                                        <td colSpan="2" style={{ padding: '15px', fontWeight: 800, color: '#333' }}>ESTIMATED TOTAL</td>
                                        <td style={{ padding: '15px', textAlign: 'right', fontWeight: 800, color: 'var(--accent)', fontSize: '16px' }}>₹{(viewingBudget.budget || 0).toLocaleString('en-IN')}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        
                        <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                            <button className="continue-btn" style={{ flex: 1, height: '44px' }} onClick={() => setViewingBudget(null)}>CLOSE REVIEW</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BuilderUserProjects;
