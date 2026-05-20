import React, { useState, useEffect } from "react";
import { Eye, UserMinus, UserPlus, Trash2, X } from "lucide-react";
import { Modal, ConfirmModal } from "../Modal";
import api from "../../services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const COLORS = ["#ff7675","#74b9ff","#55efc4","#a29bfe","#fdcb6e","#fd79a8","#e17055","#00cec9"];

function UserManagement({ searchQuery = "" }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [filterStatus, setFilterStatus] = useState("All Status");
  const [emailFilter, setEmailFilter] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'user', designs: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    setDbStatus('checking');
    const res = await api.getUsers();
    if (res.success) {
      setUsers(res.data);
      setDbStatus('connected');
    } else {
      setDbStatus('error');
      setUsers([]);
    }
    setLoading(false);
  };

  const filtered = (users || []).filter(u => {
    if (!u) return false;
    const q = ((u.name || "") + (u.email || "")).toLowerCase();
    return q.includes(searchQuery.toLowerCase()) &&
           q.includes(emailFilter.toLowerCase()) &&
           (filterStatus === "All Status" || u.status === filterStatus);
  });

  const showToast = (msg, type = "success") => toast[type](msg);

  const handleAdd = async () => {
    if (!form.name.trim()) { showToast("Please enter a name.", "error"); return; }
    if (!form.email.trim()) { showToast("Please enter an email address.", "error"); return; }
    setSaving(true);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const res = await api.createUser({ ...form, color });
    setSaving(false);
    if (res.success) {
      setUsers(p => [res.data, ...p]);
      showToast("User added successfully.", "success");
      setShowAddModal(false);
      setForm({ name: '', email: '', role: 'user', designs: 0 });
    } else {
      showToast("Failed to add user. " + res.message, "error");
    }
  };

  const toggleStatus = async (id) => {
    const user = users.find(u => u._id === id);
    const res = await api.toggleUserStatus(id);
    if (res.success) {
      setUsers(p => p.map(u => u._id === id ? res.data : u));
      showToast(`User "${res.data.name}" has been ${res.data.status === 'Active' ? 'unblocked' : 'blocked'}.`, "success");
    } else {
      showToast("Failed to update user status. " + res.message, "error");
    }
  };

  const handleDelete = async (id) => {
    const user = users.find(u => u._id === id);
    const res = await api.deleteUser(id);
    if (res.success) {
      setUsers(p => p.filter(u => u._id !== id));
      showToast(`User "${user?.name}" has been deleted.`, "success");
    } else {
      showToast("Failed to delete user. " + res.message, "error");
    }
    setConfirmDelete(null);
    setShowViewModal(false);
  };

  return (
    <div className="user-management-premium">
      <div className="section-header-premium">
        <div className="welcome-text">
          <h1>User Management</h1>
          <p>Supervise platform practitioners and client accounts.</p>
        </div>
        <div className="quick-actions-premium">
          <button className="btn-primary-premium" onClick={() => setShowAddModal(true)}>
            <i className="fas fa-plus"></i> Add New User
          </button>
        </div>
      </div>

      {dbStatus === 'error' && (
        <div className="alert-item critical" style={{ marginBottom: '25px' }}>
          <i className="fas fa-exclamation-triangle"></i>
          <div>
            <strong>Database Connection Issue</strong>
            <button className="btn-small-premium" onClick={loadUsers} style={{ marginLeft: '15px' }}>Retry</button>
          </div>
        </div>
      )}

      <div className="glass-box wide">
        <div className="box-header">
          <h3>Users List ({filtered.length})</h3>
          <div className="filter-actions">
            <div className="search-pill">
              <input type="text" placeholder="Email contains..." value={emailFilter} onChange={e => setEmailFilter(e.target.value)} />
            </div>
            <select className="select-premium" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option>All Status</option><option>Active</option><option>Blocked</option>
            </select>
          </div>
        </div>

        <div className="admin-table-container">
          <table className="admin-table-premium">
            <thead>
              <tr><th>User Identity</th><th>Role</th><th>Registration</th><th>Activity</th><th>Status</th><th>Management</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="loading-row">Processing user database...</td></tr>
              ) : filtered.length > 0 ? filtered.map(u => (
                <tr key={u._id}>
                  <td>
                    <div className="user-pill">
                      <div className="user-avatar" style={{ background: u.color || 'var(--accent)' }}>{(u.name || "?").charAt(0).toUpperCase()}</div>
                      <div className="user-meta">
                        <strong>{u.name}</strong>
                        <span>{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`role-badge ${u.role || 'user'}`}>
                      {u.role || 'user'}
                    </span>
                  </td>
                  <td>{u.regDate || "22 Mar 2026"}</td>
                  <td>
                    <div className="activity-stat">
                      <strong>{u.designs}</strong>
                      <span>Designs</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill ${u.status === 'Active' ? 'active' : 'blocked'}`}>{u.status}</span>
                  </td>
                  <td>
                    <div className="action-pill">
                      <button className="icon-action" title="View Profile" onClick={() => { setViewUser(u); setShowViewModal(true); }}><Eye size={16} /></button>
                      <button className={`icon-action ${u.status === 'Active' ? 'danger' : 'success'}`} title={u.status === "Active" ? "Restrict Access" : "Grant Access"} onClick={() => toggleStatus(u._id)}>
                        {u.status === "Active" ? <X size={16} /> : <UserPlus size={16} />}
                      </button>
                      <button className="icon-action danger" title="Remove User" onClick={() => setConfirmDelete(u._id)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="5" className="empty-row">No matching practitioners found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add & View Modals */}
      {showAddModal && (
        <Modal title="Add New User" onClose={() => { setShowAddModal(false); setForm({ name:'', email:'', designs:0 }); }}>
          <div className="modal-form">
            <div><label>Full Name *</label><input type="text" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} /></div>
            <div><label>Email Address *</label><input type="email" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} /></div>
            <div><label>Role</label><select value={form.role} onChange={e => setForm(p => ({...p, role: e.target.value}))} style={{width:'100%',padding:'10px 14px',borderRadius:'10px',border:'1.5px solid var(--border)',background:'var(--bg-primary)',fontSize:'14px'}}><option value="user">User</option><option value="builder">Builder</option><option value="admin">Admin</option></select></div>
            <div><label>Designs Count</label><input type="number" min="0" value={form.designs} onChange={e => setForm(p => ({...p, designs: Number(e.target.value)}))} /></div>
          </div>
          <div className="modal-footer">
            <button className="btn-outline-premium" onClick={() => setShowAddModal(false)}>Cancel</button>
            <button className="btn-primary-premium" onClick={handleAdd}>{saving ? 'Saving...' : 'Add User'}</button>
          </div>
        </Modal>
      )}

      {showViewModal && viewUser && (
        <Modal title="User Details" onClose={() => setShowViewModal(false)}>
          <div style={{display:'flex',alignItems:'center',gap:'16px',padding:'16px',background:'var(--bg-primary)',borderRadius:'12px',marginBottom:'16px'}}>
            <div style={{width:'64px',height:'64px',borderRadius:'50%',background:viewUser.color,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:'26px'}}>{viewUser.name.charAt(0)}</div>
            <div>
              <h3>{viewUser.name}</h3>
              <span style={{padding:'4px 12px',borderRadius:'20px',fontSize:'12px',fontWeight:700,background:viewUser.status==='Active'?'#d4edda':'#f8d7da',color:viewUser.status==='Active'?'#155724':'#721c24'}}>{viewUser.status}</span>
            </div>
          </div>
          <div className="detail-row"><span className="label">Email</span><span className="value">{viewUser.email}</span></div>
          <div className="detail-row"><span className="label">Role</span><span className="value" style={{textTransform:'capitalize'}}>{viewUser.role || 'user'}</span></div>
          <div className="detail-row"><span className="label">Registered</span><span className="value">{viewUser.regDate}</span></div>
          <div className="detail-row"><span className="label">Designs Created</span><span className="value">{viewUser.designs}</span></div>
          <div className="modal-footer">
            <button className="btn-outline" onClick={() => setShowViewModal(false)}>Close</button>
            <button className="btn-primary" style={{background:'var(--danger)'}} onClick={() => setConfirmDelete(viewUser._id)}>Delete User</button>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmModal
          title="Delete User"
          message="Are you sure you want to delete this user? This action cannot be undone."
          danger
          onConfirm={() => handleDelete(confirmDelete)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}

export default UserManagement;