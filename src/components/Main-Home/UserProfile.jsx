import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserProfile.css';
import logo from '../../assets/iamge/logo.png';
import api from '../../services/api';

/* ── Modal ── */
const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

/* ── Toast ── */
const Toast = ({ message, visible }) => (
  <div className={`toast ${visible ? 'toast-visible' : ''}`}>
    <i className="fa-solid fa-check-circle"></i> {message}
  </div>
);

/* ── Lightbox ── */
const Lightbox = ({ src, alt, open, onClose }) => {
  if (!open) return null;
  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <img src={src} alt={alt} className="lightbox-img" />
      <button className="lightbox-close" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
    </div>
  );
};



const UserProfile = () => {
  const navigate = useNavigate();
  const [activeDashboardTab, setActiveDashboardTab] = useState('Home');
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);

  const [furnitureList, setFurnitureList] = useState([]);
  const [materialsList, setMaterialsList] = useState([]);
  const [budgetProjects, setBudgetProjects] = useState([]);

  const [selectedFurniture, setSelectedFurniture] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [editingFurniture, setEditingFurniture] = useState(null);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [editingProject, setEditingProject] = useState(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300');
  const [modalOpen, setModalOpen] = useState(null);
  const [lightbox, setLightbox] = useState({ open: false, src: '', alt: '' });
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [furnitureView, setFurnitureView] = useState('builder'); // 'my' or 'builder'

  const [profileForm, setProfileForm] = useState({
    name: 'Loading...',
    location: '',
    bio: '',
    email: '',
    phone: '',
    website: ''
  });
  const [notifSettings, setNotifSettings] = useState({ email: true, push: true, projectUpdates: false, aiSuggestions: true });
  const [privacySettings, setPrivacySettings] = useState({ profileVisibility: true, showProjectsPublicly: false, dataAnalytics: true, thirdPartySharing: false });
  const [storageSettings, setStorageSettings] = useState({ autoBackup: true, backupFrequency: 'Daily' });

  const fileInputRef = useRef(null);

  const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
  const showToast = (msg) => { setToast({ visible: true, message: msg }); setTimeout(() => setToast({ visible: false, message: '' }), 3000); };

  // ── LOAD DATA ──
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        // Fetch profile and other data
        const [p, f, m, b] = await Promise.all([
          api.getProfile ? api.getProfile() : Promise.resolve({ success: false, message: 'getProfile not available' }), 
          api.getFurniture(), 
          api.getMaterials(), 
          api.getBudgets()
        ]);
        if (p && p.success) {
          const d = p.data;
          const displayName = d.name || d.email?.split('@')[0] || "User";
          setIsPro(d.isPro); setAvatarUrl(d.avatarUrl || avatarUrl);
          setProfileForm({ 
            name: displayName, 
            location: d.location || "India", 
            bio: d.bio || "Interior designer.", 
            email: d.email || "", 
            phone: d.phone || "", 
            website: d.website || "" 
          });
          localStorage.setItem("user", JSON.stringify({ ...d, name: displayName }));
          if (d.notifSettings) setNotifSettings(d.notifSettings);
          if (d.privacySettings) setPrivacySettings(d.privacySettings);
          if (d.storageSettings) setStorageSettings(d.storageSettings);
        }
        if (f.success) setFurnitureList(f.data);
        if (m.success) setMaterialsList(m.data);
        if (b.success) {
          if (b.data && b.data.length > 0) {
            setBudgetProjects(b.data);
          } else {
            setBudgetProjects([
              { _id: '1', title: 'Modern Living Room', tag: 'Medium Cost', tagClass: 'tag-medium', rooms: 1, style: 'Modern', budget: 80000, spent: 52000, progress: 65, description: 'Contemporary living room redesign.', clientName: 'Sharma Family', deadline: '2026-05-30', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300', items: [{ name: 'Sofa', price: 25000, quantity: 1, category: 'Furniture' }, { name: 'Coffee Table', price: 8000, quantity: 1, category: 'Furniture' }] },
              { _id: '2', title: 'Minimalist Modular Kitchen', tag: 'Premium Design', tagClass: 'tag-premium', rooms: 1, style: 'Minimal', budget: 250000, spent: 180000, progress: 80, description: 'Complete kitchen overhaul with smart appliances.', clientName: 'Mehta Residence', deadline: '2026-06-15', img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=300', items: [{ name: 'Countertop', price: 45000, quantity: 1, category: 'Materials' }, { name: 'Cabinets', price: 85000, quantity: 1, category: 'Furniture' }] },
              { _id: '3', title: 'Bohemian Studio Fix', tag: 'Budget Friendly', tagClass: 'tag-budget', rooms: 2, style: 'Bohemian', budget: 45000, spent: 12000, progress: 25, description: 'Cozy and colorful apartment styling on a budget.', clientName: 'Priya Desai', deadline: '2026-07-01', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=300', items: [{ name: 'Rug', price: 3500, quantity: 1, category: 'Decor' }, { name: 'Accent Chair', price: 8500, quantity: 1, category: 'Furniture' }] },
              { _id: '4', title: 'Luxury Master Suite', tag: 'Premium Design', tagClass: 'tag-premium', rooms: 1, style: 'Luxury', budget: 350000, spent: 300000, progress: 95, description: 'High-end bedroom extension with walk-in closet.', clientName: 'Oberoi Villas', deadline: '2026-05-10', img: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=300', items: [{ name: 'King Bed', price: 120000, quantity: 1, category: 'Furniture' }, { name: 'Italian Flooring', price: 150000, quantity: 1, category: 'Materials' }] }
            ]);
          }
        }
        setDbConnected(true);
      } catch (err) {
        console.warn('Backend offline:', err.message);
        setDbConnected(false);
        setFurnitureList([
          { _id: '1', name: 'Modern Velvet Sofa', category: 'Sofas', description: 'Premium 3-seater velvet sofa.', cost: 45000, brand: 'FurniCraft', material: 'Velvet + Oak Wood', dimensions: '220cm x 90cm x 80cm', color: 'Midnight Blue', uses: 14, uploaded: '2 weeks ago', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=300' },
          { _id: '2', name: 'Ergonomic Office Chair', category: 'Chairs', description: 'High-back ergonomic chair with lumbar support.', cost: 18500, brand: 'ErgoPlus', material: 'Mesh + Aluminum', dimensions: '65cm x 65cm x 120cm', color: 'Charcoal Grey', uses: 42, uploaded: '1 month ago', img: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&q=80&w=300' },
          { _id: '3', name: 'Rustic Oak Coffee Table', category: 'Tables', description: 'Solid oak coffee table with lower shelf storage.', cost: 22000, brand: 'WoodWorks', material: 'Solid Oak', dimensions: '120cm x 60cm x 45cm', color: 'Natural Oak', uses: 8, uploaded: '3 days ago', img: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&q=80&w=300' },
        ]);
        setMaterialsList([
          { _id: '1', name: 'White Calacatta Marble', type: 'Stone', description: 'Italian Calacatta marble with distinctive grey veining.', costPerUnit: 850, unit: 'sq ft', brand: 'Marmo Italia', finish: 'Polished', color: 'White with Grey Veins', uses: 8, projects: 'Modern Kitchen, Luxury Bath', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300' },
          { _id: '2', name: 'Matte Black Metal', type: 'Metal', description: 'Powder-coated matte black steel sheet.', costPerUnit: 320, unit: 'sq ft', brand: 'SteelCo', finish: 'Matte Powder Coat', color: 'Matte Black', uses: 15, projects: 'Scandi Loft, City Condo', img: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&q=80&w=300' },
        ]);
        setBudgetProjects([
          { _id: '1', title: 'Modern Living Room', tag: 'Medium Cost', tagClass: 'tag-medium', rooms: 1, style: 'Modern', budget: 80000, spent: 52000, progress: 65, description: 'Contemporary living room redesign.', clientName: 'Sharma Family', deadline: '2026-05-30', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300', items: [{ name: 'Sofa', price: 25000, quantity: 1, category: 'Furniture' }, { name: 'Coffee Table', price: 8000, quantity: 1, category: 'Furniture' }] },
          { _id: '2', title: 'Minimalist Modular Kitchen', tag: 'Premium Design', tagClass: 'tag-premium', rooms: 1, style: 'Minimal', budget: 250000, spent: 180000, progress: 80, description: 'Complete kitchen overhaul with smart appliances.', clientName: 'Mehta Residence', deadline: '2026-06-15', img: 'https://images.unsplash.com/photo-1556910103-1c02745a8e32?auto=format&fit=crop&q=80&w=300', items: [{ name: 'Countertop', price: 45000, quantity: 1, category: 'Materials' }, { name: 'Cabinets', price: 85000, quantity: 1, category: 'Furniture' }] },
          { _id: '3', title: 'Bohemian Studio Fix', tag: 'Budget Friendly', tagClass: 'tag-budget', rooms: 2, style: 'Bohemian', budget: 45000, spent: 12000, progress: 25, description: 'Cozy and colorful apartment styling on a budget.', clientName: 'Priya Desai', deadline: '2026-07-01', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=300', items: [{ name: 'Rug', price: 3500, quantity: 1, category: 'Decor' }, { name: 'Accent Chair', price: 8500, quantity: 1, category: 'Furniture' }] },
          { _id: '4', title: 'Luxury Master Suite', tag: 'Premium Design', tagClass: 'tag-premium', rooms: 1, style: 'Luxury', budget: 350000, spent: 300000, progress: 95, description: 'High-end bedroom extension with walk-in closet.', clientName: 'Oberoi Villas', deadline: '2026-05-10', img: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=300', items: [{ name: 'King Bed', price: 120000, quantity: 1, category: 'Furniture' }, { name: 'Italian Flooring', price: 150000, quantity: 1, category: 'Materials' }] }
        ]);
      } finally { setIsLoading(false); }
    };
    load();
  }, []);

  useEffect(() => {
    const h = (e) => {
      if (showNotifications && !e.target.closest('.notification-popup')) setShowNotifications(false);
      if (showUserMenu && !e.target.closest('.user-menu-popup')) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [showNotifications, showUserMenu]);

  // ── FURNITURE ACTIONS ──
  const handleDeleteFurniture = async (id) => {
    if (!window.confirm('Delete this furniture?')) return;
    try {
      if (dbConnected) await api.deleteFurniture(id);
      setFurnitureList(prev => prev.filter(i => i._id !== id));
      showToast('Furniture deleted.');
    } catch { showToast('Error deleting.'); }
  };

  const handleSaveFurniture = async (data) => {
    try {
      if (editingFurniture) {
        if (dbConnected) {
          const res = await api.editFurniture(editingFurniture._id, data);
          setFurnitureList(prev => prev.map(i => i._id === editingFurniture._id ? res.data : i));
        } else {
          setFurnitureList(prev => prev.map(i => i._id === editingFurniture._id ? { ...i, ...data } : i));
        }
        showToast('Furniture updated!');
      } else {
        if (dbConnected) {
          const res = await api.addFurniture(data);
          setFurnitureList(prev => [res.data, ...prev]);
        } else {
          setFurnitureList(prev => [{ _id: Date.now().toString(), ...data, uses: 0, uploaded: 'Just now' }, ...prev]);
        }
        showToast('Furniture added!');
      }
      setModalOpen(null); setEditingFurniture(null);
    } catch { showToast('Error saving.'); }
  };

  // ── MATERIAL ACTIONS ──
  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Delete this material?')) return;
    try {
      if (dbConnected) await api.deleteMaterial(id);
      setMaterialsList(prev => prev.filter(i => i._id !== id));
      showToast('Material deleted.');
    } catch { showToast('Error deleting.'); }
  };

  const handleSaveMaterial = async (data) => {
    try {
      if (editingMaterial) {
        if (dbConnected) {
          const res = await api.editMaterial(editingMaterial._id, data);
          setMaterialsList(prev => prev.map(i => i._id === editingMaterial._id ? res.data : i));
        } else {
          setMaterialsList(prev => prev.map(i => i._id === editingMaterial._id ? { ...i, ...data } : i));
        }
        showToast('Material updated!');
      } else {
        if (dbConnected) {
          const res = await api.addMaterial(data);
          setMaterialsList(prev => [res.data, ...prev]);
        } else {
          setMaterialsList(prev => [{ _id: Date.now().toString(), ...data, uses: 0, projects: 'Just Added' }, ...prev]);
        }
        showToast('Material added!');
      }
      setModalOpen(null); setEditingMaterial(null);
    } catch { showToast('Error saving.'); }
  };

  // ── BUDGET ACTIONS ──
  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      if (dbConnected) await api.deleteBudget(id);
      setBudgetProjects(prev => prev.filter(p => p._id !== id));
      showToast('Project deleted.');
    } catch { showToast('Error deleting.'); }
  };

  const handleSaveProject = async (data) => {
    try {
      if (editingProject) {
        if (dbConnected) {
          const res = await api.updateBudget(editingProject._id, data);
          setBudgetProjects(prev => prev.map(p => p._id === editingProject._id ? res.data : p));
        } else {
          setBudgetProjects(prev => prev.map(p => p._id === editingProject._id ? { ...p, ...data } : p));
        }
        showToast('Project updated!');
      } else {
        if (dbConnected) {
          const res = await api.createBudget(data);
          setBudgetProjects(prev => [res.data, ...prev]);
        } else {
          setBudgetProjects(prev => [{ _id: Date.now().toString(), ...data, items: [] }, ...prev]);
        }
        showToast('Project created!');
      }
      setModalOpen(null); setEditingProject(null);
    } catch { showToast('Error saving.'); }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatarUrl(url);
    try { if (dbConnected) await api.updateProfile({ avatarUrl: url }); showToast('Avatar updated!'); } catch { showToast('Avatar updated locally.'); }
  };

  const handleUpgradePro = async (plan) => {
    try {
      if (dbConnected) await api.upgradePro(plan);
      setIsPro(true); setModalOpen(null); showToast(`Upgraded to Pro (${plan})!`);
    } catch { setIsPro(true); setModalOpen(null); showToast(`Upgraded to Pro (${plan})!`); }
  };

  const handleSaveProfile = async (data) => {
    try {
      if (dbConnected) await api.updateProfile(data);
      setProfileForm(data); setModalOpen(null); showToast('Profile saved!');
    } catch { showToast('Error saving profile.'); }
  };

  const exportBudget = () => {
    setIsExporting(true); setExportProgress(0);
    const iv = setInterval(() => {
      setExportProgress(c => {
        if (c >= 100) { clearInterval(iv); setTimeout(() => { setIsExporting(false); showToast('Budget PDF exported!'); }, 500); return 100; }
        return c + 10;
      });
    }, 200);
  };

  const dashTabs = [
    { id: 'Home', icon: 'fa-solid fa-house', label: 'Home' },
    { id: 'Furniture Library', icon: 'fa-solid fa-couch', label: 'Furniture Library' },
    { id: 'Materials and Textures', icon: 'fa-solid fa-layer-group', label: 'Materials and Textures' },
    { id: 'Budget Estimation', icon: 'fa-solid fa-calculator', label: 'Budget Estimation' },
    { id: 'AI Design', icon: 'fa-solid fa-robot', label: 'AI Design' },
    { id: 'Profile', icon: 'fa-solid fa-user-cog', label: 'Profile' },
  ];



  const builderFurniture = {
    Sofas: [
      { name: "Charcoal Velvet Sofa", price: "₹85,000", img: '/furniture/velvet_sofa.png', desc: "Modern minimalist sofa with clean lines and premium velvet finish." },
      { name: "Nordic sectional", price: "₹1,20,000", img: 'https://images.unsplash.com/photo-1550254478-ead40cc54513?w=400&q=80', desc: "Minimalist modular seating with versatile configurations." }
    ],
    Beds: [
      { name: "Beige Upholstered Bed", price: "₹1,50,000", img: '/furniture/luxury_bed.png', desc: "Luxury king-size bed with a tall handcrafted headboard." },
      { name: "Zen Platform", price: "₹75,000", img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=80', desc: "Low-profile oak bed frame with a natural aesthetic." }
    ],
    Dining: [
      { name: "Artisan Oak Table", price: "₹65,000", img: '/furniture/table_real.png', desc: "Heavy-duty solid oak table with contemporary metal legs." },
      { name: "Glass Mirage", price: "₹45,000", img: '/furniture/table_real.png', desc: "Tempered glass dining surface with a geometric chrome base." }
    ],
    Chairs: [
      { name: "Eames Style Lounge", price: "₹25,000", img: '/furniture/velvet_armchair.png', desc: "Classic mid-century accent chair for sophisticated interiors." },
      { name: "Velvet Dining Chair", price: "₹12,000", img: '/furniture/velvet_armchair.png', desc: "Comfortable ergonomic chair with high-density padding." }
    ]
  };

  const [activeFurnitureCat, setActiveFurnitureCat] = useState('Sofas');

  const handleDownloadFurniture = (item) => {
    const link = document.createElement('a');
    link.href = item.img;
    link.download = `${item.name.toLowerCase().replace(/\s+/g, '_')}_3d_model.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloading ${item.name} 3D asset model...`);
  };

  const builderMaterials = {
    Wood: [
      { name: "Premium Oak", desc: "Natural light grain, seamless finish", color: "#c8a882", price: "₹850 / sqft", img: '/textures/oak_wood.png' },
      { name: "Sleek Walnut", desc: "Rich dark aesthetic with detailed grain", color: "#5c3d1e", price: "₹1200 / sqft", img: 'https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=300&q=80' },
      { name: "Golden Teak", desc: "Durable and weather-resistant premium wood", color: "#9b6b3a", price: "₹1500 / sqft", img: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=300&q=80' }
    ],
    Marble: [
      { name: "Carrara White", desc: "Elegant marble with soft grey veining", color: "#f0ede8", price: "₹2500 / sqft", img: '/textures/white_marble.png' },
      { name: "Nero Marquina", desc: "Bold black marble with white contrast", color: "#2c2c2c", price: "₹3800 / sqft", img: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=300&q=80' }
    ],
    Tiles: [
      { name: "Modern Grey", desc: "Seamless porcelain tile texture", color: "#607D8B", price: "₹450 / sqft", img: '/textures/grey_tiles.png' },
      { name: "Mosaic Blue", desc: "Decorative small format blue tiles", color: "#3498db", price: "₹750 / sqft", img: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=300&q=80' }
    ],
    Glass: [
      { name: "Frosted Mist", desc: "Soft diffusion glass for privacy", color: "rgba(220,220,220,0.8)", price: "₹450 / sqft", img: '/textures/frosted_glass.png' },
      { name: "Tinted Bronze", desc: "Modern UV protective tinted glass", color: "rgba(100,80,50,0.6)", price: "₹550 / sqft", img: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=300&q=80' }
    ]
  };

  const handleDownloadTexture = (item) => {
    const link = document.createElement('a');
    link.href = item.img;
    link.download = `${item.name.toLowerCase().replace(/\s+/g, '_')}_texture.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloading ${item.name} texture...`);
  };

  const [activeBuilderCat, setActiveBuilderCat] = useState('Wood');

  // ── FURNITURE FORM COMPONENT ──
  const FurnitureForm = ({ initial = {} }) => {
    const [form, setForm] = useState({ name: initial.name || '', category: initial.category || 'Sofas', description: initial.description || '', cost: initial.cost || '', brand: initial.brand || '', material: initial.material || '', dimensions: initial.dimensions || '', color: initial.color || '', img: initial.img || '' });
    const inp = (k) => ({ value: form[k], onChange: e => setForm(p => ({ ...p, [k]: e.target.value })), className: 'form-input' });
    return (
      <div className="form-modal">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group"><label>Name *</label><input {...inp('name')} placeholder="e.g. Velvet Armchair" /></div>
          <div className="form-group"><label>Category *</label>
            <select {...inp('category')} className="form-input">
              {['Sofas','Chairs','Tables','Lighting','Storage','Beds','Wardrobes','Decor'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Brand</label><input {...inp('brand')} placeholder="e.g. FurniCraft" /></div>
          <div className="form-group"><label>Cost (₹)</label><input {...inp('cost')} type="number" placeholder="e.g. 25000" /></div>
          <div className="form-group"><label>Material</label><input {...inp('material')} placeholder="e.g. Solid Oak" /></div>
          <div className="form-group"><label>Color</label><input {...inp('color')} placeholder="e.g. Midnight Blue" /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Dimensions</label><input {...inp('dimensions')} placeholder="e.g. 220cm x 90cm x 80cm" /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Image URL</label><input {...inp('img')} placeholder="https://..." /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Description</label><textarea {...inp('description')} rows="3" placeholder="Details about this furniture..." className="form-input"></textarea></div>
        </div>
        <div className="modal-footer">
          <button className="btn-outline" onClick={() => { setModalOpen(null); setEditingFurniture(null); }}>Cancel</button>
          <button className="btn-primary" onClick={() => { if (!form.name) { showToast('Name required!'); return; } handleSaveFurniture({ ...form, cost: parseFloat(form.cost) || 0 }); }}>
            <i className="fa-solid fa-save"></i> {initial._id ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    );
  };

  // ── MATERIAL FORM COMPONENT ──
  const MaterialForm = ({ initial = {} }) => {
    const [form, setForm] = useState({ name: initial.name || '', type: initial.type || 'Stone', description: initial.description || '', costPerUnit: initial.costPerUnit || '', unit: initial.unit || 'sq ft', brand: initial.brand || '', finish: initial.finish || '', color: initial.color || '', img: initial.img || '' });
    const inp = (k) => ({ value: form[k], onChange: e => setForm(p => ({ ...p, [k]: e.target.value })), className: 'form-input' });
    return (
      <div className="form-modal">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group"><label>Name *</label><input {...inp('name')} placeholder="e.g. Calacatta Marble" /></div>
          <div className="form-group"><label>Type *</label>
            <select {...inp('type')} className="form-input">
              {['Stone','Metal','Wood','Fabric','Glass','Ceramic','Concrete','Plastic'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Brand</label><input {...inp('brand')} placeholder="e.g. Marmo Italia" /></div>
          <div className="form-group"><label>Cost per Unit (₹)</label><input {...inp('costPerUnit')} type="number" placeholder="e.g. 850" /></div>
          <div className="form-group"><label>Unit</label>
            <select {...inp('unit')} className="form-input">
              {['sq ft','sq m','meter','piece','kg','liter'].map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Finish</label><input {...inp('finish')} placeholder="e.g. Polished" /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Color</label><input {...inp('color')} placeholder="e.g. White with Grey Veins" /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Image URL</label><input {...inp('img')} placeholder="https://..." /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Description</label><textarea {...inp('description')} rows="3" placeholder="Details about this material..." className="form-input"></textarea></div>
        </div>
        <div className="modal-footer">
          <button className="btn-outline" onClick={() => { setModalOpen(null); setEditingMaterial(null); }}>Cancel</button>
          <button className="btn-primary" onClick={() => { if (!form.name) { showToast('Name required!'); return; } handleSaveMaterial({ ...form, costPerUnit: parseFloat(form.costPerUnit) || 0 }); }}>
            <i className="fa-solid fa-save"></i> {initial._id ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    );
  };

  // ── PROJECT FORM COMPONENT ──
  const ProjectForm = ({ initial = {} }) => {
    const [form, setForm] = useState({ title: initial.title || '', style: initial.style || 'Modern', rooms: initial.rooms || 1, budget: initial.budget || '', spent: initial.spent || '', progress: initial.progress || 0, description: initial.description || '', clientName: initial.clientName || '', deadline: initial.deadline || '', tag: initial.tag || 'Draft', tagClass: initial.tagClass || 'tag-medium' });
    const inp = (k) => ({ value: form[k], onChange: e => setForm(p => ({ ...p, [k]: e.target.value })), className: 'form-input' });
    return (
      <div className="form-modal">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Project Title *</label><input {...inp('title')} placeholder="e.g. Modern Living Room" /></div>
          <div className="form-group"><label>Client Name</label><input {...inp('clientName')} placeholder="e.g. Sharma Family" /></div>
          <div className="form-group"><label>Style</label>
            <select {...inp('style')} className="form-input">
              {['Modern','Luxury','Minimal','Classic','Scandi','Industrial','Bohemian'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Rooms</label><input {...inp('rooms')} type="number" min="1" /></div>
          <div className="form-group"><label>Deadline</label><input {...inp('deadline')} type="date" /></div>
          <div className="form-group"><label>Total Budget (₹)</label><input {...inp('budget')} type="number" placeholder="e.g. 150000" /></div>
          <div className="form-group"><label>Amount Spent (₹)</label><input {...inp('spent')} type="number" placeholder="e.g. 75000" /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Progress: {form.progress}%</label>
            <input type="range" min="0" max="100" value={form.progress} onChange={e => setForm(p => ({ ...p, progress: parseInt(e.target.value) }))} style={{ width: '100%', marginTop: '0.5rem' }} />
          </div>
          <div className="form-group"><label>Tag</label>
            <select className="form-input" value={form.tag} onChange={e => {
              const v = e.target.value;
              const cls = v === 'Premium Design' ? 'tag-premium' : v === 'Budget Friendly' ? 'tag-budget' : 'tag-medium';
              setForm(p => ({ ...p, tag: v, tagClass: cls }));
            }}>
              {['Draft','Medium Cost','Budget Friendly','Premium Design','In Progress','Completed'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Description</label><textarea {...inp('description')} rows="3" placeholder="Project details..." className="form-input"></textarea></div>
        </div>
        <div className="modal-footer">
          <button className="btn-outline" onClick={() => { setModalOpen(null); setEditingProject(null); }}>Cancel</button>
          <button className="btn-primary" onClick={() => {
            if (!form.title) { showToast('Title required!'); return; }
            handleSaveProject({ ...form, name: form.title, budget: parseFloat(form.budget) || 0, spent: parseFloat(form.spent) || 0, rooms: parseInt(form.rooms) || 1 });
          }}>
            <i className="fa-solid fa-save"></i> {initial._id ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="profile-page" style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <Toast message={toast.message} visible={toast.visible} />

      {/* ── NAV ── */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e1e8ed', padding: '0 2rem', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1400px', margin: '0 auto', height: '70px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img src={logo} alt="Logo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>BuildVision</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <button onClick={() => setShowNotifications(!showNotifications)} style={{ background: 'var(--accent-bg)', border: '1px solid var(--border)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
                <i className="fa-solid fa-bell" style={{ color: 'var(--text-primary)' }}></i>
                <span style={{ position: 'absolute', top: '-2px', right: '-2px', background: '#e74c3c', color: 'white', borderRadius: '50%', width: '12px', height: '12px', fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>2</span>
              </button>
              {showNotifications && (
                <div className="notification-popup" style={{ position: 'absolute', top: '50px', right: '0', background: '#fff', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', width: '300px', zIndex: 1001 }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}><h4 style={{ margin: 0 }}>Notifications</h4></div>
                  {[
                    { icon: 'fa-solid fa-star', text: 'New Design Battle: Minimalist Office', time: '2h ago', unread: true },
                    { icon: 'fa-solid fa-comment', text: 'Marco V. replied to your comment', time: '3h ago', unread: true },
                    { icon: 'fa-solid fa-heart', text: 'Your project got 50 new likes', time: '1d ago', unread: false },
                  ].map((n, i) => (
                    <div key={i} onClick={() => { showToast(n.text); setShowNotifications(false); }} style={{ padding: '0.875rem 1rem', display: 'flex', gap: '0.75rem', cursor: 'pointer', background: n.unread ? 'var(--accent-bg)' : 'transparent', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ background: n.unread ? 'var(--accent)' : 'var(--accent-bg)', color: n.unread ? 'white' : 'var(--accent)', padding: '0.4rem', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><i className={n.icon} style={{ fontSize: '0.75rem' }}></i></div>
                      <div><p style={{ margin: '0 0 0.2rem', fontSize: '0.85rem', color: 'var(--text-primary)' }}>{n.text}</p><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{n.time}</span></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <button onClick={() => setShowUserMenu(!showUserMenu)} style={{ background: 'var(--accent-bg)', border: '1px solid var(--border)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <i className="fa-solid fa-cog" style={{ color: 'var(--text-primary)' }}></i>
              </button>
              {showUserMenu && (
                <div className="user-menu-popup" style={{ position: 'absolute', top: '50px', right: '0', background: '#fff', border: '1px solid var(--border)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', width: '240px', zIndex: 1001 }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                    <h4 style={{ margin: 0 }}>{profileForm.name}</h4>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{profileForm.email}</p>
                  </div>
                  {[{ icon: 'fa-user', text: 'Edit Profile', action: () => { setModalOpen('editProfile'); setShowUserMenu(false); } }, { icon: 'fa-cog', text: 'Settings', action: () => { setActiveDashboardTab('Profile'); setShowUserMenu(false); } }, { icon: 'fa-chart-line', text: 'Dashboard', action: () => { setActiveDashboardTab('Home'); setShowUserMenu(false); } }].map((item, i) => (
                    <div key={i} onClick={item.action} style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                      <i className={`fa-solid ${item.icon}`} style={{ color: 'var(--text-secondary)', width: '16px' }}></i>
                      <span style={{ fontSize: '0.875rem' }}>{item.text}</span>
                    </div>
                  ))}
                  <div style={{ padding: '0.5rem 1rem', borderTop: '1px solid var(--border)' }}>
                    <div onClick={() => { if (window.confirm('Logout?')) { showToast('Logging out...'); localStorage.clear(); setTimeout(() => navigate('/'), 1500); } }} style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', color: '#e74c3c' }}>
                      <i className="fa-solid fa-sign-out-alt"></i><span style={{ fontSize: '0.875rem' }}>Logout</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ── MAIN ── */}
      <main className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar-wrapper">
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleAvatarChange} style={{ display: 'none' }} />
            <img src={avatarUrl} alt="User" className="profile-avatar" />
            <button className="edit-avatar-btn" onClick={() => fileInputRef.current.click()}><i className="fa-solid fa-camera"></i></button>
          </div>
          <div className="profile-info">
            <h1>{profileForm.name}</h1>
            <div className="profile-meta">
              <span><i className="fa-solid fa-location-dot"></i> {profileForm.location}</span>
              <span><i className="fa-regular fa-calendar-days"></i> Member since 2026</span>
            </div>
            <div className="badges">{isPro && <span className="badge pro-badge"><i className="fa-solid fa-crown"></i> PRO</span>}</div>
          </div>
          <div className="profile-actions">
            {isPro ? <button className="btn-primary" style={{ cursor: 'default' }}><i className="fa-solid fa-crown" style={{ marginRight: '0.5rem' }}></i>Pro Member</button>
              : <button className="btn-primary" onClick={() => navigate('/pricing')}>Switch to Pro</button>}
          </div>
        </div>

        <div className="profile-nav">
          {dashTabs.map(item => (
            <button key={item.id} className={`tab-item ${activeDashboardTab === item.id ? 'active' : ''}`} onClick={() => setActiveDashboardTab(item.id)}>
              <i className={item.icon}></i> {item.label}
            </button>
          ))}
        </div>

        <div className="profile-layout" style={{ background: '#f8f9fa', padding: '2rem' }}>
          <div className="content-area content-full">
            <div className="module-card">

              {/* ══ HOME ══ */}
              {activeDashboardTab === 'Home' && (
                <>
                  <div className="dashboard-welcome">
                    <div className="welcome-text">
                      <h2>Welcome back, {profileForm.name.split(' ')[0]}!</h2>
                      <p className="module-subtitle">Here's your design studio overview.</p>
                    </div>
                    <div className="welcome-date"><i className="fa-regular fa-calendar"></i> {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
                  </div>
                  <div className="dash-section">
                    <h3 className="section-title"><i className="fa-solid fa-bolt"></i> Quick Actions</h3>
                    <div className="quick-actions-grid">
                      {[
                        { icon: 'fa-solid fa-plus', label: 'New Project', color: '#608c73', bg: 'rgba(96,140,115,0.15)', action: () => { setEditingProject(null); setModalOpen('projectForm'); } },
                        { icon: 'fa-solid fa-cloud-arrow-up', label: 'Upload Texture', color: '#3498db', bg: 'rgba(52,152,219,0.15)', action: () => { setEditingMaterial(null); setModalOpen('materialForm'); } },
                        { icon: 'fa-solid fa-couch', label: 'Add Furniture', color: '#9b59b6', bg: 'rgba(155,89,182,0.15)', action: () => { setEditingFurniture(null); setModalOpen('furnitureForm'); } },
                        { icon: 'fa-solid fa-compass', label: 'Browse Catalog', color: '#bda27e', bg: 'rgba(189,162,126,0.15)', action: () => showToast('Opening catalog...') },
                      ].map((a, i) => (
                        <button key={i} className="quick-action-card" onClick={a.action}>
                          <div className="qa-icon" style={{ background: a.bg, color: a.color }}><i className={a.icon}></i></div>
                          <span>{a.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="dash-section">
                    <h3 className="section-title"><i className="fa-solid fa-chart-line"></i> Studio Overview</h3>
                    <div className="stats-grid">
                      {[
                        { label: 'Active Projects', value: budgetProjects.length, icon: 'fa-folder-open', color: '#608c73' },
                        { label: 'Furniture Models', value: furnitureList.length, icon: 'fa-couch', color: '#3498db' },
                        { label: 'Materials', value: materialsList.length, icon: 'fa-layer-group', color: '#bda27e' },
                        { label: 'Storage Used', value: '67%', icon: 'fa-database', color: '#e67e22' },
                      ].map((s, i) => (
                        <div key={i} className="stat-card">
                          <div className="stat-icon" style={{ background: `${s.color}22`, color: s.color }}><i className={`fa-solid ${s.icon}`}></i></div>
                          <div className="stat-info"><span className="stat-value">{s.value}</span><span className="stat-label">{s.label}</span></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="dash-section">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <h3 className="section-title" style={{ margin: 0 }}><i className="fa-solid fa-clock-rotate-left"></i> Recent Projects</h3>
                      <button className="btn-outline btn-sm" onClick={() => setActiveDashboardTab('Budget Estimation')}>View All</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
                      {budgetProjects.slice(0, 3).map((p, i) => (
                        <div key={p._id || i} onClick={() => { setSelectedProject(p); setModalOpen('projectDetails'); }} style={{ background: 'var(--card-bg)', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.3s ease' }}>
                          <div style={{ height: '150px', position: 'relative', background: 'linear-gradient(135deg,#667eea,#764ba2)' }}>
                            {p.img && <img src={p.img} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }} />}
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.7))' }}></div>
                            <span style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: (p.progress || 0) > 50 ? 'rgba(96,140,115,0.9)' : 'rgba(231,76,60,0.9)', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '600' }}>{(p.progress || 0) > 50 ? 'In Progress' : 'Planning'}</span>
                            <h3 style={{ position: 'absolute', bottom: '0.75rem', left: '1rem', color: 'white', margin: 0, fontSize: '1rem' }}>{p.title}</h3>
                          </div>
                          <div style={{ padding: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Progress</span>
                              <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--accent)' }}>{p.progress || 0}%</span>
                            </div>
                            <div style={{ background: 'var(--border)', borderRadius: '8px', height: '6px', overflow: 'hidden', marginBottom: '1rem' }}>
                              <div style={{ width: `${p.progress || 0}%`, height: '100%', background: 'linear-gradient(90deg,#608c73,#7ab592)', borderRadius: '8px' }}></div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button className="btn-outline btn-sm" style={{ flex: 1 }} onClick={(e) => { e.stopPropagation(); setSelectedProject(p); setModalOpen('projectDetails'); }}><i className="fa-solid fa-eye"></i> View</button>
                              <button className="btn-primary btn-sm" style={{ flex: 1 }} onClick={(e) => { e.stopPropagation(); setEditingProject(p); setModalOpen('projectForm'); }}><i className="fa-solid fa-edit"></i> Edit</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </>
              )}

              {/* ══ FURNITURE LIBRARY ══ */}
              {activeDashboardTab === 'Furniture Library' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                      <h2>Furniture Library</h2>
                      <p className="module-subtitle">Explore professional grade 3D assets from the builder's selection.</p>
                    </div>
                  </div>

                  <div className="builder-catalog-layout">
                    <div className="category-sidebar" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                      {Object.keys(builderFurniture).map(cat => (
                        <button key={cat} className={`cat-chip ${activeFurnitureCat === cat ? 'active' : ''}`} onClick={() => setActiveFurnitureCat(cat)}
                          style={{ padding: '10px 24px', borderRadius: '12px', border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.3s', background: activeFurnitureCat === cat ? 'var(--accent)' : 'white', color: activeFurnitureCat === cat ? 'white' : 'var(--text-primary)', fontWeight: '600', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <i className={`fa-solid ${cat === 'Sofas' ? 'fa-couch' : cat === 'Beds' ? 'fa-bed' : cat === 'Dining' ? 'fa-utensils' : 'fa-chair'}`}></i>
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div className="courses-grid">
                      {builderFurniture[activeFurnitureCat].map((item, idx) => (
                        <div key={idx} className="course-card fup" style={{ animationDelay: `${idx * 0.1}s` }}>
                          <div className="course-img" style={{ backgroundImage: `url(${item.img})`, position: 'relative' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }}></div>
                          </div>
                          <div style={{ padding: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                              <h4 style={{ margin: 0, fontSize: '1rem' }}>{item.name}</h4>
                              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent)' }}>{item.price}</span>
                            </div>
                            <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button className="btn-outline btn-sm" style={{ flex: 1 }} onClick={() => showToast(`${item.name} added to your project`)}>
                                <i className="fa-solid fa-plus"></i> Use
                              </button>
                              <button className="btn-outline btn-sm" style={{ border: '1px solid var(--accent)', color: 'var(--accent)' }} onClick={() => handleDownloadFurniture(item)}>
                                <i className="fa-solid fa-download"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ══ MATERIALS ══ */}
              {activeDashboardTab === 'Materials and Textures' && (
                <div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h2>Materials and Textures</h2>
                    <p className="module-subtitle">Explore professional grade materials for your designs.</p>
                  </div>

                  <div className="builder-catalog-layout">
                    <div className="category-sidebar" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                      {Object.keys(builderMaterials).map(cat => (
                        <button key={cat} className={`cat-chip ${activeBuilderCat === cat ? 'active' : ''}`} onClick={() => setActiveBuilderCat(cat)}
                          style={{ padding: '10px 24px', borderRadius: '12px', border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.3s', background: activeBuilderCat === cat ? 'var(--accent)' : 'white', color: activeBuilderCat === cat ? 'white' : 'var(--text-primary)', fontWeight: '600', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <i className={`fa-solid ${cat === 'Wood' ? 'fa-tree' : cat === 'Marble' ? 'fa-gem' : cat === 'Tiles' ? 'fa-table-cells' : 'fa-glass-water'}`}></i>
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div className="courses-grid">
                      {builderMaterials[activeBuilderCat].map((item, idx) => (
                        <div key={idx} className="course-card fup" style={{ animationDelay: `${idx * 0.1}s` }}>
                          <div className="course-img" style={{ backgroundImage: `url(${item.img})`, position: 'relative' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }}></div>
                            <div style={{ position: 'absolute', bottom: '10px', left: '12px', padding: '2px 8px', borderRadius: '4px', background: item.color, border: '1px solid rgba(255,255,255,0.3)' }}></div>
                          </div>
                          <div style={{ padding: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                              <h4 style={{ margin: 0, fontSize: '1rem' }}>{item.name}</h4>
                              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent)' }}>{item.price}</span>
                            </div>
                            <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button className="btn-outline btn-sm" style={{ flex: 1 }} onClick={() => showToast(`${item.name} selected for design`)}>
                                <i className="fa-solid fa-plus"></i> Use
                              </button>
                              <button className="btn-outline btn-sm" style={{ border: '1px solid var(--accent)', color: 'var(--accent)' }} onClick={() => handleDownloadTexture(item)}>
                                <i className="fa-solid fa-download"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ══ BUDGET ESTIMATION ══ */}
              {activeDashboardTab === 'Budget Estimation' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div><h2>Budget Estimation</h2><p style={{ color: 'var(--text-secondary)', margin: 0 }}>Manage your interior design projects and budgets.</p></div>
                    <button className="btn-primary" onClick={() => { setEditingProject(null); setModalOpen('projectForm'); }}><i className="fa-solid fa-plus"></i> New Project</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {[
                      { label: 'Total Budget', value: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(budgetProjects.reduce((s, p) => s + (p?.budget || 0), 0)), icon: 'fa-wallet', color: '#608c73' },
                      { label: 'Total Spent', value: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(budgetProjects.reduce((s, p) => s + (p?.spent || 0), 0)), icon: 'fa-shopping-cart', color: '#e74c3c' },
                      { label: 'Remaining', value: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(budgetProjects.reduce((s, p) => s + ((p?.budget || 0) - (p?.spent || 0)), 0)), icon: 'fa-piggy-bank', color: '#3498db' },
                      { label: 'Projects', value: budgetProjects.length, icon: 'fa-folder-open', color: '#e67e22' },
                    ].map((s, i) => (
                      <div key={i} style={{ background: 'var(--card-bg)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ background: `${s.color}22`, color: s.color, padding: '0.6rem', borderRadius: '8px', display: 'inline-flex', marginBottom: '0.6rem' }}><i className={`fa-solid ${s.icon}`}></i></div>
                        <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text-primary)' }}>{s.value}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                  {isLoading ? <div style={{ padding: '3rem', textAlign: 'center' }}><div className="spinner"></div></div> : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                      {budgetProjects.map((p) => (
                        <div key={p._id} style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', transition: 'all 0.2s' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                            <div>
                              <h4 style={{ margin: '0 0 0.2rem' }}>{p.title}</h4>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.clientName && `${p.clientName} • `}{p.rooms} room(s) • {p.style}</span>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <span className={`tag ${p.tagClass || 'tag-medium'}`}>{p.tag}</span>
                              <button className="icon-btn" style={{ color: '#3498db', fontSize: '0.85rem' }} onClick={() => { setEditingProject(p); setModalOpen('projectForm'); }} title="Edit">
                                <i className="fa-solid fa-pen"></i>
                              </button>
                              <button className="icon-btn" style={{ color: '#e74c3c', fontSize: '0.85rem' }} onClick={() => handleDeleteProject(p._id)} title="Delete">
                                <i className="fa-solid fa-trash"></i>
                              </button>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                            <span><span style={{ color: 'var(--text-secondary)' }}>Budget: </span><strong>{formatCurrency(p.budget)}</strong></span>
                            <span><span style={{ color: 'var(--text-secondary)' }}>Spent: </span><strong style={{ color: '#e74c3c' }}>{formatCurrency(p.spent)}</strong></span>
                            {p.deadline && <span><span style={{ color: 'var(--text-secondary)' }}>Deadline: </span><strong>{p.deadline}</strong></span>}
                          </div>
                          <div style={{ background: 'var(--border)', borderRadius: '4px', height: '8px', overflow: 'hidden', marginBottom: '0.75rem' }}>
                            <div style={{ width: `${Math.min(((p.spent || 0) / (p.budget || 1)) * 100, 100)}%`, height: '100%', background: (p.spent / p.budget) > 0.8 ? '#e74c3c' : '#608c73', borderRadius: '4px' }}></div>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn-outline btn-sm" onClick={() => { setSelectedProject(p); setModalOpen('projectDetails'); }}>
                              <i className="fa-solid fa-eye"></i> View Details
                            </button>
                            <button className="btn-outline btn-sm" onClick={() => { setEditingProject(p); setModalOpen('projectForm'); }}>
                              <i className="fa-solid fa-pen"></i> Edit
                            </button>
                            <button className="btn-outline btn-sm" onClick={exportBudget}>
                              <i className="fa-solid fa-file-pdf"></i> Export PDF
                            </button>
                          </div>
                        </div>
                      ))}
                      {budgetProjects.length === 0 && <div style={{ padding: '4rem', textAlign: 'center', opacity: 0.5 }}><i className="fa-solid fa-calculator" style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}></i><p>No projects yet.</p></div>}
                    </div>
                  )}
                </div>
              )}

              {/* ══ AI DESIGN ══ */}
              {activeDashboardTab === 'AI Design' && (
                <div>
                  <div style={{ marginBottom: '2rem' }}>
                    <h2>AI Interior Design Assistant</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Get intelligent design suggestions and automate your workflow.</p>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {[
                      { title: "AI Planner", icon: "📐", desc: "Generate efficient floor plans and spatial layouts.", route: "/ai-planner", color: "#667eea" },
                      { title: "3D Model Generate", icon: "🧊", desc: "Convert 2D plans into photorealistic 3D environments.", route: "/ai-3d-model", color: "#608c73" },
                      { title: "AI Texture", icon: "🎨", desc: "Apply smart textures and materials to your 3D models.", route: "/ai-texture", color: "#e67e22" },
                      { title: "AI Furniture Suggestion", icon: "🛋️", desc: "Intelligent furniture placement and styling suggestions.", route: "/ai-furniture", color: "#3498db" },
                    ].map((s, i) => (
                      <div key={i} className="glass-card" style={{ padding: '25px', borderRadius: '16px', border: '1px solid var(--border)', background: '#fff', textAlign: 'center', transition: 'transform 0.3s ease', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                        <div style={{ fontSize: '50px', marginBottom: '15px' }}>{s.icon}</div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '10px', color: 'var(--text-primary)' }}>{s.title}</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '20px' }}>{s.desc}</p>
                        <button className="btn-primary sm" style={{ width: '100%', marginTop: 'auto' }} onClick={() => navigate(s.route)}>
                          Launch Service
                        </button>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '40px', padding: '30px', background: 'rgba(96, 140, 115, 0.05)', borderRadius: '16px', border: '1px dashed #608c73' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#608c73' }}>
                      <i className="fa-solid fa-circle-info" style={{ fontSize: '20px' }}></i>
                      <div>
                        <h4 style={{ margin: 0 }}>Pro AI Capabilities</h4>
                        <p style={{ margin: '5px 0 0', fontSize: '0.85rem' }}>As a Pro member, you have unlimited access to high-resolution 3D generation and floor plan optimizations.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ══ PROFILE SETTINGS ══ */}
              {activeDashboardTab === 'Profile' && (
                <div>
                  <h2>Profile Settings</h2>
                  <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                    {[
                      { icon: 'fa-solid fa-user', title: 'Edit Profile', desc: 'Update your personal information', action: 'editProfile' },
                      { icon: 'fa-solid fa-lock', title: 'Change Password', desc: 'Update password and security', action: 'changePassword' },
                      { icon: 'fa-solid fa-bell', title: 'Notifications', desc: 'Manage notification preferences', action: 'notifications' },
                      { icon: 'fa-solid fa-shield-alt', title: 'Privacy Settings', desc: 'Control your privacy settings', action: 'privacy' },
                      { icon: 'fa-solid fa-database', title: 'Data & Storage', desc: 'Manage backup settings', action: 'dataStorage' },
                      { icon: 'fa-solid fa-sign-out-alt', title: 'Logout', desc: 'Sign out of your account', danger: true, action: 'logout' },
                    ].map((s, i) => (
                      <div key={i} onClick={() => { if (s.action === 'logout') { if (window.confirm('Logout?')) { showToast('Logging out...'); localStorage.clear(); setTimeout(() => navigate('/'), 1500); } } else setModalOpen(s.action); }}
                        style={{ background: 'var(--card-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
                        <div style={{ background: s.danger ? '#e74c3c22' : 'var(--accent-bg)', color: s.danger ? '#e74c3c' : 'var(--accent)', padding: '0.75rem', borderRadius: '8px' }}><i className={s.icon}></i></div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: '0 0 0.2rem', color: s.danger ? '#e74c3c' : 'var(--text-primary)' }}>{s.title}</h4>
                          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{s.desc}</p>
                        </div>
                        <i className="fa-solid fa-chevron-right" style={{ color: 'var(--text-secondary)' }}></i>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>

      {/* ══════════ MODALS ══════════ */}

      {/* Furniture Form Modal */}
      <Modal open={modalOpen === 'furnitureForm'} onClose={() => { setModalOpen(null); setEditingFurniture(null); }} title={editingFurniture ? 'Edit Furniture' : 'Add Furniture Model'}>
        <FurnitureForm initial={editingFurniture || {}} />
      </Modal>

      {/* Furniture Details Modal */}
      <Modal open={modalOpen === 'furnitureDetails'} onClose={() => setModalOpen(null)} title={selectedFurniture?.name || 'Furniture Details'}>
        {selectedFurniture && (
          <div>
            <img src={selectedFurniture.img} alt={selectedFurniture.name} style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.25rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              {[
                { label: 'Category', value: selectedFurniture.category, icon: 'fa-tag' },
                { label: 'Cost', value: selectedFurniture.cost ? formatCurrency(selectedFurniture.cost) : '—', icon: 'fa-indian-rupee-sign' },
                { label: 'Brand', value: selectedFurniture.brand || '—', icon: 'fa-building' },
                { label: 'Material', value: selectedFurniture.material || '—', icon: 'fa-layer-group' },
                { label: 'Dimensions', value: selectedFurniture.dimensions || '—', icon: 'fa-ruler-combined' },
                { label: 'Color', value: selectedFurniture.color || '—', icon: 'fa-palette' },
                { label: 'Used in projects', value: selectedFurniture.uses || 0, icon: 'fa-chart-simple' },
                { label: 'Uploaded', value: selectedFurniture.uploaded || '—', icon: 'fa-clock' },
              ].map((item, i) => (
                <div key={i} style={{ background: 'var(--accent-bg)', padding: '0.75rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}><i className={`fa-solid ${item.icon}`} style={{ marginRight: '0.4rem' }}></i>{item.label}</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.value}</div>
                </div>
              ))}
            </div>
            {selectedFurniture.description && <div style={{ background: 'var(--accent-bg)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}><p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.6' }}>{selectedFurniture.description}</p></div>}
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setModalOpen(null)}>Close</button>
              <button className="btn-primary" onClick={() => { setEditingFurniture(selectedFurniture); setModalOpen('furnitureForm'); }}><i className="fa-solid fa-pen"></i> Edit</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Material Form Modal */}
      <Modal open={modalOpen === 'materialForm'} onClose={() => { setModalOpen(null); setEditingMaterial(null); }} title={editingMaterial ? 'Edit Material' : 'Upload New Material'}>
        <MaterialForm initial={editingMaterial || {}} />
      </Modal>

      {/* Material Details Modal */}
      <Modal open={modalOpen === 'materialDetails'} onClose={() => setModalOpen(null)} title={selectedMaterial?.name || 'Material Details'}>
        {selectedMaterial && (
          <div>
            <img src={selectedMaterial.img} alt={selectedMaterial.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.25rem', filter: 'grayscale(10%)' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              {[
                { label: 'Type', value: selectedMaterial.type, icon: 'fa-layer-group' },
                { label: 'Cost per Unit', value: selectedMaterial.costPerUnit ? `₹${selectedMaterial.costPerUnit} / ${selectedMaterial.unit}` : '—', icon: 'fa-indian-rupee-sign' },
                { label: 'Brand', value: selectedMaterial.brand || '—', icon: 'fa-building' },
                { label: 'Finish', value: selectedMaterial.finish || '—', icon: 'fa-star' },
                { label: 'Color', value: selectedMaterial.color || '—', icon: 'fa-palette' },
                { label: 'Used Times', value: selectedMaterial.uses || 0, icon: 'fa-chart-simple' },
                { label: 'Used in Projects', value: selectedMaterial.projects || '—', icon: 'fa-folder-open' },
              ].map((item, i) => (
                <div key={i} style={{ background: 'var(--accent-bg)', padding: '0.75rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}><i className={`fa-solid ${item.icon}`} style={{ marginRight: '0.4rem' }}></i>{item.label}</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.value}</div>
                </div>
              ))}
            </div>
            {selectedMaterial.description && <div style={{ background: 'var(--accent-bg)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}><p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.6' }}>{selectedMaterial.description}</p></div>}
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setModalOpen(null)}>Close</button>
              <button className="btn-primary" onClick={() => { setEditingMaterial(selectedMaterial); setModalOpen('materialForm'); }}><i className="fa-solid fa-pen"></i> Edit</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Project Form Modal */}
      <Modal open={modalOpen === 'projectForm'} onClose={() => { setModalOpen(null); setEditingProject(null); }} title={editingProject ? 'Edit Project' : 'Create New Project'}>
        <ProjectForm initial={editingProject || {}} />
      </Modal>

      {/* Project Details Modal */}
      <Modal open={modalOpen === 'projectDetails'} onClose={() => setModalOpen(null)} title={selectedProject?.title || 'Project Details'}>
        {selectedProject && (
          <div className="budget-details-modal">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              {[
                { label: 'Client', value: selectedProject.clientName || '—', icon: 'fa-user' },
                { label: 'Style', value: selectedProject.style || '—', icon: 'fa-paintbrush' },
                { label: 'Rooms', value: selectedProject.rooms || '—', icon: 'fa-door-open' },
                { label: 'Deadline', value: selectedProject.deadline || '—', icon: 'fa-calendar' },
                { label: 'Total Budget', value: formatCurrency(selectedProject.budget), icon: 'fa-wallet' },
                { label: 'Amount Spent', value: formatCurrency(selectedProject.spent), icon: 'fa-shopping-cart' },
              ].map((item, i) => (
                <div key={i} style={{ background: 'var(--accent-bg)', padding: '0.75rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}><i className={`fa-solid ${item.icon}`} style={{ marginRight: '0.4rem' }}></i>{item.label}</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.value}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Progress</span>
                <span style={{ fontWeight: '600', color: 'var(--accent)' }}>{selectedProject.progress || 0}%</span>
              </div>
              <div style={{ background: 'var(--border)', borderRadius: '8px', height: '10px', overflow: 'hidden' }}>
                <div style={{ width: `${selectedProject.progress || 0}%`, height: '100%', background: 'linear-gradient(90deg,#608c73,#7ab592)', borderRadius: '8px' }}></div>
              </div>
            </div>
            {selectedProject.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.25rem', padding: '0.75rem', background: 'var(--accent-bg)', borderRadius: '8px' }}>{selectedProject.description}</p>}
            {(selectedProject.items || []).length > 0 && (
              <div className="modal-scroll-area">
                <h4 style={{ margin: '0 0 0.75rem' }}>Budget Breakdown</h4>
                <table className="details-table">
                  <thead><tr><th>Item</th><th>Category</th><th>Qty</th><th className="text-right">Price</th></tr></thead>
                  <tbody>
                    {(selectedProject.items || []).map((it, idx) => (
                      <tr key={idx}>
                        <td>{it.name || it.n || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{it.category || '—'}</td>
                        <td>{it.quantity || it.q || 1}</td>
                        <td className="text-right">{formatCurrency(it.price || it.p)}</td>
                      </tr>
                    ))}
                    <tr className="total-row"><td colSpan="3"><strong>Total</strong></td><td className="text-right"><strong>{formatCurrency((selectedProject.items || []).reduce((s, i) => s + (i.price || i.p || 0) * (i.quantity || i.q || 1), 0))}</strong></td></tr>
                  </tbody>
                </table>
              </div>
            )}
            <div className="modal-footer">
              <button className="btn-outline" onClick={exportBudget}><i className="fa-solid fa-file-pdf"></i> Export PDF</button>
              <button className="btn-outline" onClick={() => { setEditingProject(selectedProject); setModalOpen('projectForm'); }}><i className="fa-solid fa-pen"></i> Edit</button>
              <button className="btn-primary" onClick={() => setModalOpen(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Upgrade Modal */}
      <Modal open={modalOpen === 'upgrade'} onClose={() => setModalOpen(null)} title="Upgrade to Pro">
        <div className="upgrade-plans">
          {[
            { name: 'Monthly', price: '₹2,390', period: '/mo', features: ['Unlimited renders', '50 GB storage', 'Priority support'] },
            { name: 'Annual', price: '₹1,590', period: '/mo', features: ['Everything in Monthly', '100 GB storage', 'Custom branding'], popular: true },
          ].map(plan => (
            <div key={plan.name} className={`plan-card ${plan.popular ? 'popular' : ''}`}>
              {plan.popular && <div className="popular-tag">Most Popular</div>}
              <h3>{plan.name}</h3>
              <div className="plan-price"><span className="price">{plan.price}</span>{plan.period}</div>
              <ul>{plan.features.map(f => <li key={f}><i className="fa-solid fa-check"></i> {f}</li>)}</ul>
              <button className={plan.popular ? 'btn-gradient' : 'btn-outline'} style={{ width: '100%' }} onClick={() => handleUpgradePro(plan.name)}>Choose {plan.name}</button>
            </div>
          ))}
        </div>
      </Modal>

      {/* Edit Profile */}
      <Modal open={modalOpen === 'editProfile'} onClose={() => setModalOpen(null)} title="Edit Profile">
        <div className="form-modal">
          <div className="form-group"><label>Full Name</label><input type="text" defaultValue={profileForm.name} id="ep-name" className="form-input" /></div>
          <div className="form-group"><label>Location</label><input type="text" defaultValue={profileForm.location} id="ep-location" className="form-input" /></div>
          <div className="form-group"><label>Email</label><input type="email" defaultValue={profileForm.email} id="ep-email" className="form-input" /></div>
          <div className="form-group"><label>Phone</label><input type="tel" defaultValue={profileForm.phone} id="ep-phone" className="form-input" /></div>
          <div className="form-group"><label>Website</label><input type="text" defaultValue={profileForm.website} id="ep-website" className="form-input" /></div>
          <div className="form-group"><label>Bio</label><textarea defaultValue={profileForm.bio} id="ep-bio" className="form-input" rows="3"></textarea></div>
          <div className="form-actions">
            <button className="btn-outline" onClick={() => setModalOpen(null)}>Cancel</button>
            <button className="btn-primary" onClick={() => handleSaveProfile({ name: document.getElementById('ep-name').value, location: document.getElementById('ep-location').value, email: document.getElementById('ep-email').value, phone: document.getElementById('ep-phone').value, website: document.getElementById('ep-website').value, bio: document.getElementById('ep-bio').value })}>
              <i className="fa-solid fa-save"></i> Save Changes
            </button>
          </div>
        </div>
      </Modal>

      {/* Change Password */}
      <Modal open={modalOpen === 'changePassword'} onClose={() => setModalOpen(null)} title="Change Password">
        <div className="form-modal">
          <div className="form-group"><label>Current Password</label><input type="password" className="form-input" /></div>
          <div className="form-group"><label>New Password</label><input type="password" className="form-input" /></div>
          <div className="form-group"><label>Confirm New Password</label><input type="password" className="form-input" /></div>
          <div className="form-actions">
            <button className="btn-outline" onClick={() => setModalOpen(null)}>Cancel</button>
            <button className="btn-primary" onClick={() => { showToast('Password changed!'); setModalOpen(null); }}>Update Password</button>
          </div>
        </div>
      </Modal>

      {/* Notifications */}
      <Modal open={modalOpen === 'notifications'} onClose={() => setModalOpen(null)} title="Notification Settings">
        <div className="form-modal">
          {[{ key: 'email', label: 'Email Notifications' }, { key: 'push', label: 'Push Notifications' }, { key: 'projectUpdates', label: 'Project Updates' }, { key: 'aiSuggestions', label: 'AI Suggestions' }].map(item => (
            <div key={item.key} className="form-group"><label className="checkbox-label"><input type="checkbox" defaultChecked={notifSettings[item.key]} id={`notif-${item.key}`} /><span>{item.label}</span></label></div>
          ))}
          <div className="form-actions">
            <button className="btn-outline" onClick={() => setModalOpen(null)}>Cancel</button>
            <button className="btn-primary" onClick={async () => {
              const s = { email: document.getElementById('notif-email').checked, push: document.getElementById('notif-push').checked, projectUpdates: document.getElementById('notif-projectUpdates').checked, aiSuggestions: document.getElementById('notif-aiSuggestions').checked };
              if (dbConnected) await api.updateNotifications(s);
              setNotifSettings(s); showToast('Saved!'); setModalOpen(null);
            }}><i className="fa-solid fa-save"></i> Save</button>
          </div>
        </div>
      </Modal>

      {/* Privacy */}
      <Modal open={modalOpen === 'privacy'} onClose={() => setModalOpen(null)} title="Privacy Settings">
        <div className="form-modal">
          {[{ key: 'profileVisibility', label: 'Profile Visible Publicly' }, { key: 'showProjectsPublicly', label: 'Show Projects Publicly' }, { key: 'dataAnalytics', label: 'Allow Data Analytics' }, { key: 'thirdPartySharing', label: 'Allow Third-party Sharing' }].map(item => (
            <div key={item.key} className="form-group"><label className="checkbox-label"><input type="checkbox" defaultChecked={privacySettings[item.key]} id={`priv-${item.key}`} /><span>{item.label}</span></label></div>
          ))}
          <div className="form-actions">
            <button className="btn-outline" onClick={() => setModalOpen(null)}>Cancel</button>
            <button className="btn-primary" onClick={async () => {
              const s = { profileVisibility: document.getElementById('priv-profileVisibility').checked, showProjectsPublicly: document.getElementById('priv-showProjectsPublicly').checked, dataAnalytics: document.getElementById('priv-dataAnalytics').checked, thirdPartySharing: document.getElementById('priv-thirdPartySharing').checked };
              if (dbConnected) await api.updatePrivacy(s);
              setPrivacySettings(s); showToast('Saved!'); setModalOpen(null);
            }}><i className="fa-solid fa-save"></i> Save</button>
          </div>
        </div>
      </Modal>

      {/* Data & Storage */}
      <Modal open={modalOpen === 'dataStorage'} onClose={() => setModalOpen(null)} title="Data & Storage">
        <div className="form-modal">
          <div className="storage-info"><div className="storage-bar"><div className="storage-used" style={{ width: '67%' }}></div></div><p style={{ margin: '0.5rem 0 1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>6.7 GB of 10 GB used</p></div>
          <div className="form-group"><label className="checkbox-label"><input type="checkbox" id="stor-autoBackup" defaultChecked={storageSettings.autoBackup} /><span>Auto Backup</span></label></div>
          <div className="form-group"><label>Backup Frequency</label><select id="stor-freq" className="form-input" defaultValue={storageSettings.backupFrequency}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></div>
          <div className="form-actions">
            <button className="btn-outline" onClick={() => setModalOpen(null)}>Cancel</button>
            <button className="btn-primary" onClick={async () => {
              const s = { autoBackup: document.getElementById('stor-autoBackup').checked, backupFrequency: document.getElementById('stor-freq').value };
              if (dbConnected) await api.updateStorage(s);
              setStorageSettings(s); showToast('Saved!'); setModalOpen(null);
            }}><i className="fa-solid fa-save"></i> Save</button>
          </div>
        </div>
      </Modal>



      {/* Export Overlay */}
      {isExporting && (
        <div className="export-overlay">
          <div className="export-content">
            <div className="spinner"></div>
            <h3>Generating Budget PDF...</h3>
            <div className="progress-bar-wrap"><div className="progress-bar" style={{ width: `${exportProgress}%` }}></div></div>
            <p>{exportProgress}% Complete</p>
          </div>
        </div>
      )}

      <Lightbox src={lightbox.src} alt={lightbox.alt} open={lightbox.open} onClose={() => setLightbox({ open: false, src: '', alt: '' })} />
    </div>
  );
};

export default UserProfile;