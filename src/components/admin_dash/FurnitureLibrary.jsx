import React, { useState, useEffect } from "react";
import { Modal, ConfirmModal } from "../Modal";
import { Trash2 } from "lucide-react";
import api from "../../services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CAT_IMGS = {
  Sofa: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80',
  Bed: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80',
  Table: 'https://images.unsplash.com/photo-1611269154421-4e27233ac5c7?w=400&q=80',
  Other: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&q=80',
};

function FurnitureLibrary({ armchairImg, searchQuery = "" }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [category, setCategory] = useState("All");
  const [filter, setFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: 'Sofa' });
  const [saving, setSaving] = useState(false);

  const showToast = (msg, type = "success") => toast[type](msg);

  useEffect(() => { loadItems(); }, []);

  const loadItems = async () => {
    setLoading(true);
    const res = await api.getFurniture();
    if (res.success) { setItems(res.data); setDbStatus('connected'); }
    else { setItems([]); setDbStatus('error'); }
    setLoading(false);
  };

  const filtered = (items || []).filter(i =>
    i && (i.name || "").toLowerCase().includes((searchQuery || filter).toLowerCase()) &&
    (category === "All" || (i.category || i.type) === category)
  );

  const openAdd = () => { setEditId(null); setForm({ name: '', price: '', category: 'Sofa' }); setShowModal(true); };
  const openEdit = (item) => { setEditId(item._id); setForm({ name: item.name, price: item.price, category: item.category }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) { showToast("Please enter a furniture name.", "error"); return; }
    if (!form.price.trim()) { showToast("Please enter a price.", "error"); return; }
    setSaving(true);
    if (editId) {
      const res = await api.editFurniture(editId, form);
      if (res.success) { setItems(p => p.map(i => i._id === editId ? res.data : i)); showToast("Furniture item updated successfully.", "success"); setShowModal(false); }
      else showToast("Failed to update. " + res.message, "error");
    } else {
      const res = await api.addFurniture(form);
      if (res.success) { setItems(p => [res.data, ...p]); showToast("Furniture item added successfully.", "success"); setShowModal(false); }
      else showToast("Failed to add item. " + res.message, "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const item = items.find(i => i._id === id);
    const res = await api.deleteFurniture(id);
    if (res.success) { setItems(p => p.filter(i => i._id !== id)); showToast(`"${item?.name}" has been deleted.`, "success"); }
    else showToast("Failed to delete item. " + res.message, "error");
    setConfirmDelete(null);
  };


  return (
    <div className="library-premium">
      <div className="section-header-premium">
        <div className="welcome-text">
          <h1>Furniture Library</h1>
          <p>Global inventory of high-end digital assets for architectural visualization.</p>
        </div>
        <div className="quick-actions-premium">
          <button className="btn-primary-premium" onClick={openAdd}>
            <i className="fas fa-plus"></i> Add Piece
          </button>
        </div>
      </div>

      <div className="glass-box wide">
        <div className="box-header">
          <h3>Collection ({filtered.length} Items)</h3>
          <div className="filter-actions">
            <div className="search-pill">
              <input type="text" placeholder="Search pieces..." value={filter} onChange={e => setFilter(e.target.value)} />
            </div>
            <select className="select-premium" value={category} onChange={e => setCategory(e.target.value)}>
              <option>All Categories</option><option>Sofa</option><option>Bed</option><option>Table</option>
            </select>
          </div>
        </div>

        <div className="furniture-grid-premium">
          {loading ? (
            <div className="loading-state-full"><i className="fas fa-spinner fa-spin"></i> Cataloguing assets...</div>
          ) : filtered.length > 0 ? filtered.map(item => (
            <div key={item._id} className="furniture-card-premium">
              <div className="card-media">
                <img src={CAT_IMGS[item.category] || armchairImg} alt={item.name} onError={e => { e.target.src = armchairImg; }} />
                <div className="card-overlay">
                  <span className="badge-premium">{item.category}</span>
                </div>
              </div>
              <div className="card-body">
                <div className="card-title-row">
                  <h4>{item.name}</h4>
                  <span className="price-tag">{item.price || (item.cost ? `₹${item.cost}` : '')}</span>
                </div>
                <div className="card-actions-premium">
                  <button className="btn-action-premium approve" onClick={() => openEdit(item)}>
                    <i className="fas fa-edit"></i> Edit Details
                  </button>
                  <button className="btn-icon-premium" onClick={() => setConfirmDelete(item._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          )) : (
            <div className="empty-state-premium">
              <i className="fas fa-couch"></i>
              <p>No furniture assets found in this collection.</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={editId ? "Edit Furniture" : "Add New Furniture"} onClose={() => setShowModal(false)}>
          <div className="modal-form">
            <div><label>Furniture Name *</label><input type="text" placeholder="e.g. Velvet Armchair" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><label>Price *</label><input type="text" placeholder="e.g. $1,200" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} /></div>
            <div><label>Category</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                <option>Sofa</option><option>Bed</option><option>Table</option><option>Other</option>
              </select>
            </div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', height: '130px' }}>
              <img src={CAT_IMGS[form.category]} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-outline-premium" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn-primary-premium" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Furniture'}</button>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmModal title="Delete Furniture" message="Are you sure you want to delete this item? This cannot be undone." danger onConfirm={() => handleDelete(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}
    </div>
  );
}
export default FurnitureLibrary;
