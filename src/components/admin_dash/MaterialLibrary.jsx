import React, { useState, useEffect } from "react";
import { Modal, ConfirmModal } from "../Modal";
import api from "../../services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CAT_IMGS = {
  Wood: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=200&q=80',
  Marble: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=80',
  Tiles: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200&q=80',
  Stone: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=200&q=80',
  Other: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200&q=80',
};
const CAT_COLORS = { Wood: '#8B5E3C', Marble: '#9E9E9E', Tiles: '#5C7CFA', Stone: '#607D8B', Other: '#888' };

function MaterialLibrary({ woodTexture, searchQuery = "" }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [filter, setFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'Wood', price: '', description: '' });
  const [saving, setSaving] = useState(false);

  const showToast = (msg, type = "success") => toast[type](msg);

  useEffect(() => { loadItems(); }, []);

  const loadItems = async () => {
    setLoading(true);
    const res = await api.getMaterials();
    if (res.success) { setItems(res.data); setDbStatus('connected'); }
    else { setItems([]); setDbStatus('error'); }
    setLoading(false);
  };

  const filtered = (items || []).filter(m =>
    m && (
      (m.name || "").toLowerCase().includes((searchQuery || filter).toLowerCase()) ||
      (m.category || m.type || "").toLowerCase().includes((searchQuery || filter).toLowerCase())
    )
  );

  const openAdd = () => { setEditId(null); setForm({ name: '', category: 'Wood', price: '', description: '' }); setShowModal(true); };
  const openEdit = (m) => { setEditId(m._id); setForm({ name: m.name, category: m.category, price: m.price, description: m.description || "" }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) { showToast("Please enter a material name.", "error"); return; }
    if (!form.price.trim()) { showToast("Please enter a price.", "error"); return; }
    setSaving(true);
    const priceVal = form.price.includes('/') ? form.price : `${form.price} / sqft`;
    const data = { ...form, price: priceVal };
    if (editId) {
      const res = await api.editMaterial(editId, data);
      if (res.success) { setItems(p => p.map(m => m._id === editId ? res.data : m)); showToast("Material updated successfully.", "success"); setShowModal(false); }
      else showToast("Failed to update material. " + res.message, "error");
    } else {
      const res = await api.addMaterial(data);
      if (res.success) { setItems(p => [res.data, ...p]); showToast("Material added successfully.", "success"); setShowModal(false); }
      else showToast("Failed to add material. " + res.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const mat = items.find(m => m._id === id);
    const res = await api.deleteMaterial(id);
    if (res.success) { setItems(p => p.filter(m => m._id !== id)); showToast(`"${mat?.name}" has been deleted.`, "success"); }
    else showToast("Failed to delete material. " + res.message, "error");
    setConfirmDelete(null);
  };


  return (
    <div className="library-premium">
      <div className="section-header-premium">
        <div className="welcome-text">
          <h1>Material Library</h1>
          <p>Super-res texture collection and surface finish global repository.</p>
        </div>
        <div className="quick-actions-premium">
          <button className="btn-primary-premium" onClick={openAdd}>
            <i className="fas fa-plus"></i> Add Material
          </button>
        </div>
      </div>

      {dbStatus === 'error' && (
        <div className="alert-item critical" style={{ marginBottom: '25px' }}>
          <i className="fas fa-exclamation-circle"></i>
          <div>
            <strong>Material Sync Offline</strong>
            <button className="btn-small-premium" onClick={loadItems} style={{ marginLeft: '15px' }}>Reconnect</button>
          </div>
        </div>
      )}

      <div className="glass-box wide">
        <div className="box-header">
          <h3>Inventory ({filtered.length} Items)</h3>
          <div className="filter-actions">
            <div className="search-pill">
              <input type="text" placeholder="Search materials..." value={filter} onChange={e => setFilter(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="material-list-premium">
          {loading ? (
            <div className="loading-state-full"><i className="fas fa-spinner fa-spin"></i> Indexing textures...</div>
          ) : filtered.length > 0 ? filtered.map(m => (
            <div key={m._id} className="material-row-premium">
              <div className="material-visual-pill" style={{ backgroundColor: CAT_COLORS[m.category] || CAT_COLORS[m.type] || '#888' }}></div>
              <div className="material-details-new">
                <div className="m-name-row">
                  <h4>{m.name}</h4>
                  <span className="m-cat-tag">{m.category || m.type}</span>
                </div>
                <div className="m-desc-row">
                  <p>{m.description || `High-quality ${(m.category || m.type || "Other").toLowerCase()} finish`}</p>
                  <span className="m-price-tag">{m.price || m.costPerUnit}</span>
                </div>
              </div>
              <div className="card-actions-premium">
                <button className="btn-icon-premium" title="Edit" onClick={() => openEdit(m)}><i className="fas fa-pen"></i></button>
                <button className="btn-icon-premium danger" title="Delete" onClick={() => setConfirmDelete(m._id)}><i className="fas fa-trash-alt"></i></button>
              </div>
            </div>
          )) : (
            <div className="empty-state-premium">
              <i className="fas fa-brush"></i>
              <p>No architectural materials found in the registry.</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={editId ? "Edit Material" : "Add New Material"} onClose={() => setShowModal(false)}>
          <div className="modal-form">
            <div><label>Material Name *</label><input type="text" placeholder="e.g. Polished White Marble" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><label>Category</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                <option>Wood</option><option>Marble</option><option>Tiles</option><option>Stone</option><option>Other</option>
              </select>
            </div>
            <div><label>Description</label><textarea placeholder="Short details..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}></textarea></div>
            <div><label>Price *</label><input type="text" placeholder="e.g. $18 / sqft" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} /></div>

            <div style={{ borderRadius: '12px', overflow: 'hidden', height: '100px' }}>
              <img src={CAT_IMGS[form.category]} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-outline-premium" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn-primary-premium" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Material'}</button>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmModal title="Delete Material" message="Are you sure you want to delete this material? This cannot be undone." danger onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}
    </div>
  );
}
export default MaterialLibrary;
