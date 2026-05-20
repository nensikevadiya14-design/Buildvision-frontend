import React, { useState, useEffect } from "react";
import { Modal, ConfirmModal } from "../Modal";
import { Trash2, CheckCircle, AlertTriangle, Clock, HelpCircle, Eye } from "lucide-react";
import api from "../../services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../components/Main-Home/UserProjects.css"; // Reuse the styles

const PROJECT_IMGS = [
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80',
];

function UserProjectReview({ villaImg, searchQuery = "" }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [activeTab, setActiveTab] = useState("All");
  const [comments, setComments] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [viewingBudget, setViewingBudget] = useState(null);

  const showToast = (msg, type = "success") => toast[type](msg);

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.getProjects();
      if (res.success) {
        setProjects(res.data || []);
        const c = {};
        (res.data || []).forEach(p => { if (p) c[p._id] = p.adminComment || ''; });
        setComments(c);
        setDbStatus('connected');
      } else {
        setProjects([]);
        setDbStatus('error');
      }
    } catch (e) {
      console.error("Projects Fetch Error:", e);
      setDbStatus('error');
    }
    setLoading(false);
  };

  const filtered = (projects || []).filter(p => {
    if (!p) return false;
    const name = String(p.name || "").toLowerCase();
    const loc = String(p.location || "").toLowerCase();
    const title = String(p.title || "").toLowerCase();
    const style = String(p.style || "").toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchSearch = name.includes(q) || loc.includes(q) || title.includes(q);
    
    if (activeTab === 'All') return matchSearch;
    
    const targetTag = activeTab.toLowerCase();
    const matchesBHK = style.includes(targetTag) || title.includes(targetTag) || name.includes(targetTag);
    return matchSearch && matchesBHK;
  });

  const handleAction = async (id, newStatus) => {
    const res = await api.updateProjectStatus(id, newStatus, comments[id] || '');
    if (res.success) { 
      setProjects(prev => prev.map(x => (x._id || x.id) === id ? res.data : x)); 
      showToast(`Project status updated to "${newStatus}".`, "success"); 
    } else {
      showToast("Failed to update status. " + res.message, "error");
    }
  };

  const saveComment = async (id) => {
    const proj = projects.find(p => (p._id || p.id) === id);
    if (!proj) return;
    const res = await api.updateProjectStatus(id, proj.status, comments[id]);
    if (res.success) { 
      setProjects(prev => prev.map(x => (x._id || x.id) === id ? res.data : x)); 
      showToast("Audit note saved successfully.", "success"); 
    } else {
      showToast("Failed to save audit note. " + res.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      const proj = projects.find(p => (p._id || p.id) === id);
      const res = await api.deleteProject(id);
      if (res.success) { 
        setProjects(prev => prev.filter(x => (x._id || x.id) !== id)); 
        showToast(`Project "${proj?.name || 'Design'}" has been deleted.`, "success"); 
      } else {
        showToast("Failed to delete project: " + (res.message || "Unknown error"), "error");
      }
    } catch (error) {
       showToast("An error occurred while deleting.", "error");
    }
    setConfirmDelete(null);
  };

  return (
    <div className="user-projects-page admin" style={{ padding: 0, minHeight: 'auto', background: 'transparent' }}>
       <div className="pg-hd" style={{ marginBottom: '32px' }}>
        <div>
          <h1>Manage User Projects</h1>
          <div className="sub">Review and audit all design submissions categorized by layout type</div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {["All", "1BHK", "2BHK", "3BHK", "4BHK", "5BHK"].map(tab => (
             <button 
                key={tab} 
                className={`p-pill ${activeTab === tab ? 'active' : ''}`} 
                onClick={() => setActiveTab(tab)}
             >
                {tab}
             </button>
          ))}
        </div>
      </div>

      <div className="projects-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))' }}>
        {loading ? (
             <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px' }}>Synchronizing registry...</div>
        ) : filtered.length > 0 ? filtered.map(p => (
          <div key={p._id} className="project-card-template fup" style={{ backgroundColor: 'white' }}>
             <div className="project-image-box">
                <img src={p.img || p.mainImage || villaImg} alt={p.name} onError={e => { e.target.src = villaImg; }} />
                <div className="project-progress-overlay">
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${p.progress || 10}%` }}></div>
                    </div>
                    <span>{p.progress || 10}% Complete</span>
                </div>
            </div>

            <div className="project-content-box">
                                <div className="project-meta-top">
                                    <span className={`project-tag-status ${p.status?.toLowerCase()}`}>{p.status || "Pending"}</span>
                                    <span className="project-rooms">{p.rooms || 'N/A'} Rooms</span>
                                    {p.budget > 0 && <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent)', marginLeft: 'auto' }}>₹{(p.budget / 100000).toFixed(2)}L</span>}
                                </div>
                                <h3>{p.name}</h3>
                                <p>{p.description || "A custom architectural design created in the BuildVision Editor."}</p>
                                
                                {p.items?.length > 0 && (
                                    <button 
                                        className="btn-outline btn-sm" 
                                        style={{ alignSelf: 'flex-start', margin: '5px 0 15px', padding: '6px 12px', fontSize: '10px', height: 'auto', borderStyle: 'dashed' }}
                                        onClick={() => setViewingBudget(p)}
                                    >
                                        <Eye size={12} style={{ marginRight: '6px' }} /> VIEW BUDGET BREAKDOWN ({p.items.length} items)
                                    </button>
                                )}
                                
                                <div className="admin-audit-box" style={{ marginTop: 'auto', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                    <label style={{ fontSize: '10px', color: '#999', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Internal Audit Note</label>
                    <div style={{ position: 'relative' }}>
                        <textarea 
                            style={{ width: '100%', border: '1px solid #eee', borderRadius: '12px', padding: '12px', fontSize: '13px', minHeight: '80px', background: '#fcfcfc', color: '#555' }}
                            value={comments[p._id] || ''} 
                            onChange={e => setComments(c => ({...c, [p._id]: e.target.value}))} 
                            placeholder="Add evaluation notes..." 
                        />
                        <button 
                            onClick={() => saveComment(p._id)} 
                            style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: '8px', padding: '5px 12px', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                        >
                            SAVE
                        </button>
                    </div>
                </div>
            </div>

            <div className="project-footer">
                <div className="project-actions" style={{ gap: '10px' }}>
                    <button 
                        className="continue-btn" 
                        style={{ flex: 2, background: 'var(--accent)' }}
                        onClick={() => handleAction(p._id, 'Approved')}
                    >
                        APPROVE DESIGN
                    </button>
                    <button 
                        className="delete-btn" 
                        style={{ flex: 1, background: '#f8d7da', color: '#721c24' }}
                        onClick={() => handleAction(p._id, 'Flagged')}
                    >
                         FLAG
                    </button>
                    <button 
                        className="delete-btn" 
                        style={{ width: '54px', minWidth: '54px', flex: 'none', background: '#f8f9fa', color: '#ff6b6b' }}
                        onClick={() => setConfirmDelete(p._id)}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
          </div>
        )) : (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px 20px', backgroundColor: 'white', borderRadius: '28px', border: '1px dashed #eee' }}>
             <HelpCircle size={48} style={{ color: '#eee', marginBottom: '20px' }} />
             <p style={{ color: '#999' }}>No projects found matching your criteria.</p>
          </div>
        )}
      </div>

      {confirmDelete && (
        <ConfirmModal title="Delete Project" message="Are you sure you want to permanently delete this project? This cannot be undone." danger onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}

      {viewingBudget && (
        <Modal 
          open={!!viewingBudget} 
          onClose={() => setViewingBudget(null)} 
          title={`Budget Estimate: ${viewingBudget.name}`}
        >
          <div style={{ padding: '20px' }}>
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
                <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '12px' }}>
                    <div style={{ fontSize: '10px', color: '#999', fontWeight: 800, textTransform: 'uppercase', marginBottom: '5px' }}>Project Style</div>
                    <div style={{ fontWeight: 700, color: '#333' }}>{viewingBudget.style || viewingBudget.type || 'Standard'}</div>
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
                                <td style={{ padding: '12px 15px', fontWeight: 500, color: '#333' }}>{item.name || item.n || '—'}</td>
                                <td style={{ padding: '12px 15px', color: '#999', fontSize: '11px' }}>{item.category || 'Interior'}</td>
                                <td style={{ padding: '12px 15px', textAlign: 'right', fontWeight: 600, color: '#555' }}>
                                    ₹{(item.price || item.p || 0).toLocaleString('en-IN')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot style={{ background: '#fcfcfc', borderTop: '2px solid #eee' }}>
                        <tr>
                            <td colSpan="2" style={{ padding: '15px', fontWeight: 800, color: '#333' }}>GRAND TOTAL</td>
                            <td style={{ padding: '15px', textAlign: 'right', fontWeight: 800, color: 'var(--accent)', fontSize: '16px' }}>₹{(viewingBudget.budget || 0).toLocaleString('en-IN')}</td>
                        </tr>
                    </tfoot>
                </table>
             </div>
             
             <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                 <button className="btn-outline" style={{ flex: 1 }} onClick={() => setViewingBudget(null)}>CLOSE WINDOW</button>
             </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default UserProjectReview;
