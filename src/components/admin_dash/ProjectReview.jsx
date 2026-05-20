import React, { useState, useEffect } from "react";
import { Modal, ConfirmModal } from "../Modal";
import { Trash2, Edit3 } from "lucide-react";
import api from "../../services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PROJECT_IMGS = [
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80',
];

const INITIAL_FORM = {
  name: '',
  type: '2BHK',
  location: '',
  floors: 1,
  apartments: '',
  description: '',
  mainImage: '/assets/iamge/project/Shree Sadan.jpg',
  overlayImage: '/assets/iamge/project/Shree Sadan.jpg',
  builderCompany: 'BuildVision Builders',
  builderExperience: '10+ Years',
  builderProjects: 10,
  builderRating: 4.5,
  price: 0,
  featured: false,
  status: 'ongoing'
};

function ProjectReview({ villaImg, searchQuery = "" }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [activeTab, setActiveTab] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg, type = "success") => toast[type](msg);

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.getMainHomeProjects({});
      if (res.success) {
        setProjects(res.data);
        setDbStatus('connected');
      } else {
        setProjects([]);
        setDbStatus('error');
      }
    } catch (e) {
      setProjects([]);
      setDbStatus('error');
    }
    setLoading(false);
  };

  const filtered = (projects || []).filter(p => {
    if (!p) return false;
    const name = p.name || "";
    const loc = p.location || "";
    const matchSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      loc.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTab = activeTab === 'All' || 
                    (activeTab === 'Ongoing' && p.status === 'ongoing') || 
                    (activeTab === 'Completed' && p.status === 'completed') || 
                    (activeTab === 'Upcoming' && p.status === 'upcoming');
    return matchSearch && matchTab;
  });

  const handleAction = async (id, newStatus) => {
    const proj = projects.find(x => x._id === id);
    const res = await api.updateMainHomeProject(id, { ...proj, status: newStatus });
    if (res.success) { 
      setProjects(p => p.map(x => x._id === id ? res.data : x)); 
      showToast(`Project status updated to "${newStatus}".`, "success"); 
    } else {
      showToast("Failed to update status. " + res.message, "error");
    }
  };

  const handleDelete = async (id) => {
    const proj = projects.find(p => p._id === id);
    const res = await api.deleteMainHomeProject(id);
    if (res.success) { 
      setProjects(p => p.filter(x => x._id !== id)); 
      showToast(`Project "${proj?.name}" has been deleted.`, "success"); 
    } else {
      showToast("Failed to delete project. " + res.message, "error");
    }
    setConfirmDelete(null);
  };

  const handleAddOrUpdate = async () => {
    if (!form.name.trim()) { showToast("Please enter a project name.", "error"); return; }
    if (!form.location.trim()) { showToast("Please enter a location.", "error"); return; }
    if (!form.type.trim()) { showToast("Please enter a type (e.g. 2BHK).", "error"); return; }
    
    setSaving(true);
    try {
      let res;
      if (editingId) {
        res = await api.updateMainHomeProject(editingId, form);
      } else {
        res = await api.createMainHomeProject(form);
      }

      if (res.success) {
        if (editingId) {
          setProjects(p => p.map(x => x._id === editingId ? res.data : x));
          showToast("Project updated successfully.", "success");
        } else {
          setProjects(p => [res.data, ...p]);
          showToast("Project added successfully.", "success");
        }
        setShowAddModal(false);
        setForm(INITIAL_FORM);
        setEditingId(null);
      } else {
        showToast("Failed to save project. " + res.message, "error");
      }
    } catch (e) {
      showToast("An error occurred while saving.", "error");
    }
    setSaving(false);
  };

  const openEdit = (p) => {
    setForm(p);
    setEditingId(p._id);
    setShowAddModal(true);
  };

  const STATUS_STYLE = {
    ongoing:   { bg: '#e3f2fd', color: '#1976d2' },
    completed: { bg: '#d4edda', color: '#155724' },
    upcoming:  { bg: '#fff3cd', color: '#856404' },
  };

  return (
    <div className="project-review-premium">
      <div className="section-header-premium">
        <div className="welcome-text">
          <h1>Main Home Projects</h1>
          <p>Manage projects displayed on the main landing page.</p>
        </div>
        <div className="quick-actions-premium">
          <button className="btn-primary-premium" onClick={() => { setForm(INITIAL_FORM); setEditingId(null); setShowAddModal(true); }}>
            <i className="fas fa-plus"></i> New Project
          </button>
        </div>
      </div>

      {dbStatus === 'error' && (
        <div className="alert-item critical" style={{ marginBottom: '25px' }}>
          <i className="fas fa-exclamation-circle"></i>
          <div>
            <strong>Database Offline</strong>
            <button className="btn-small-premium" onClick={loadProjects} style={{ marginLeft: '15px' }}>Reconnect</button>
          </div>
        </div>
      )}

      <div className="glass-box wide">
        <div className="box-header">
          <h3>Projects Catalog ({filtered.length})</h3>
          <div className="filter-actions">
            {["All","Ongoing","Completed","Upcoming"].map(t => (
              <button key={t} className={`btn-tab-premium ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className="project-grid-premium">
          {loading ? (
            <div className="loading-state-full"><i className="fas fa-spinner fa-spin"></i> Synchronizing projects...</div>
          ) : filtered.length > 0 ? filtered.map(p => {
            const st = STATUS_STYLE[p.status] || STATUS_STYLE.ongoing;
            return (
              <div key={p._id} className="project-card-premium">
                <div className="card-media">
                  <img src={p.mainImage || villaImg} alt={p.name} onError={e => { e.target.src = villaImg; }} />
                  <div className="card-overlay">
                    <span className={`badge-premium ${p.status}`} style={{backgroundColor: st.bg, color: st.color}}>{p.status}</span>
                    <div className="media-stats"><i className="fas fa-tag"></i> ₹{(p.price || 0).toLocaleString("en-IN")}</div>
                  </div>
                </div>
                <div className="card-body">
                  <div className="card-title-row">
                    <h4>{p.name}</h4>
                    <span className="location-pill"><i className="fas fa-map-marker-alt"></i> {p.location}</span>
                  </div>
                  <p className="card-desc">{p.description || "No description provided."}</p>
                  
                  <div className="project-info-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px' }}>
                    <div><strong>Type:</strong> {p.type}</div>
                    <div><strong>Floors:</strong> {p.floors}</div>
                    <div><strong>Units:</strong> {p.apartments}</div>
                    <div><strong>Rating:</strong> {p.builderRating} ⭐</div>
                  </div>

                  <div className="card-actions-premium" style={{marginTop: 'auto'}}>
                    <select 
                      className="btn-action-premium" 
                      value={p.status} 
                      onChange={(e) => handleAction(p._id, e.target.value)}
                      style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'inherit' }}
                    >
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="upcoming">Upcoming</option>
                    </select>
                    <button className="btn-icon-premium" onClick={() => openEdit(p)} title="Edit Project"><Edit3 size={16} /></button>
                    <button className="btn-icon-premium" onClick={() => setConfirmDelete(p._id)} title="Delete Project"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="empty-state-premium">
              <i className="fas fa-folder-open"></i>
              <p>No projects found in this registry.</p>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <Modal title={editingId ? "Edit Project" : "Add New Project"} onClose={() => { setShowAddModal(false); setForm(INITIAL_FORM); setEditingId(null); }}>
          <div className="modal-form" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label>Project Name *</label>
              <input type="text" placeholder="e.g. Venus Planet" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} />
            </div>
            <div>
              <label>Type *</label>
              <input type="text" placeholder="e.g. 2BHK" value={form.type} onChange={e => setForm(p => ({...p, type: e.target.value}))} />
            </div>
            <div>
              <label>Location *</label>
              <input type="text" placeholder="e.g. Shela, Ahmedabad" value={form.location} onChange={e => setForm(p => ({...p, location: e.target.value}))} />
            </div>
            <div>
              <label>Price (₹) *</label>
              <input type="number" placeholder="e.g. 4500000" value={form.price} onChange={e => setForm(p => ({...p, price: Number(e.target.value)}))} />
            </div>
            <div>
              <label>Status</label>
              <select value={form.status} onChange={e => setForm(p => ({...p, status: e.target.value}))}>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
            <div>
              <label>Floors</label>
              <input type="number" value={form.floors} onChange={e => setForm(p => ({...p, floors: Number(e.target.value)}))} />
            </div>
            <div>
              <label>Apartments/Units</label>
              <input type="text" placeholder="e.g. 120 Units" value={form.apartments} onChange={e => setForm(p => ({...p, apartments: e.target.value}))} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label>Description</label>
              <textarea placeholder="Describe the project..." value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} />
            </div>
            <div>
              <label>Builder Company</label>
              <input type="text" value={form.builderCompany} onChange={e => setForm(p => ({...p, builderCompany: e.target.value}))} />
            </div>
            <div>
              <label>Experience</label>
              <input type="text" placeholder="e.g. 15+ Years" value={form.builderExperience} onChange={e => setForm(p => ({...p, builderExperience: e.target.value}))} />
            </div>
            <div>
              <label>Total Projects</label>
              <input type="number" value={form.builderProjects} onChange={e => setForm(p => ({...p, builderProjects: Number(e.target.value)}))} />
            </div>
            <div>
              <label>Rating (1-5)</label>
              <input type="number" step="0.1" max="5" min="0" value={form.builderRating} onChange={e => setForm(p => ({...p, builderRating: Number(e.target.value)}))} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label>Main Image URL</label>
              <input type="text" value={form.mainImage} onChange={e => setForm(p => ({...p, mainImage: e.target.value, overlayImage: e.target.value}))} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm(p => ({...p, featured: e.target.checked}))} />
              <label htmlFor="featured" style={{ marginBottom: 0 }}>Featured Project</label>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-outline-premium" onClick={() => setShowAddModal(false)}>Cancel</button>
            <button className="btn-primary-premium" onClick={handleAddOrUpdate} disabled={saving}>{saving ? 'Saving...' : (editingId ? 'Update Project' : 'Add Project')}</button>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmModal title="Delete Project" message="Are you sure you want to permanently delete this project? This cannot be undone." danger onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}
    </div>
  );
}
export default ProjectReview;
