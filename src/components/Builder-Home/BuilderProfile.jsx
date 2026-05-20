import { useState, useEffect, useRef } from 'react';
import './BuilderProfile.css';
import logo from '../../assets/iamge/logo.png';
import api from '../../services/api';
import BuilderNavbar from './BuilderNavbar';

/* ── Modal ── */
const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="builder-modal-overlay" onClick={onClose}>
      <div className="builder-modal-content" onClick={e => e.stopPropagation()}>
        <div className="builder-modal-header">
          <h2>{title}</h2>
          <button className="builder-modal-close" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
        </div>
        <div className="builder-modal-body">{children}</div>
      </div>
    </div>
  );
};

/* ── Toast ── */
const Toast = ({ message, visible }) => (
  <div className={`builder-toast ${visible ? 'visible' : ''}`}>
    <i className="fa-solid fa-circle-check"></i> {message}
  </div>
);

const BuilderProfile = () => {
    const [activeTab, setActiveTab] = useState('Overview');
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [profile, setProfile] = useState({
        name: "Builder Name",
        company: "BuildVision Corp",
        email: "builder@buildvision.com",
        phone: "+91 98765 43210",
        bio: "Premium construction & design services specializing in luxury apartments and smart homes.",
        location: "Ahmedabad, Gujarat",
        website: "www.buildvision-corp.in",
        avaImg: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&facepad=3",
        coverImg: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop"
    });
    
    const [stats, setStats] = useState({
        totalProjects: 0,
        totalDesigns: 0,
        totalMaterials: 0,
        totalFurniture: 0
    });

    const [toast, setToast] = useState({ visible: false, message: '' });
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    
    const showToast = (msg) => {
        setToast({ visible: true, message: msg });
        setTimeout(() => setToast({ visible: false, message: '' }), 3000);
    };

    const fileInputRef = useRef(null);
    const coverInputRef = useRef(null);

    useEffect(() => {
        const fetchBuilderData = async () => {
            setLoading(true);
            try {
                const [pRes, oRes] = await Promise.all([
                    api.getBuilderProfile(),
                    api.getOverview()
                ]);
                
                if (pRes.success && pRes.data) {
                    setProfile(prev => ({ ...prev, ...pRes.data, name: pRes.data.name || prev.name }));
                }
                
                if (oRes.success && oRes.data) {
                    setStats({
                        totalProjects: oRes.data.totalProjects || 0,
                        totalDesigns: oRes.data.totalDesigns || 0,
                        totalMaterials: oRes.data.totalMaterials || 0,
                        totalFurniture: oRes.data.totalFurniture || 0
                    });
                }
            } catch (error) {
                console.warn("Backend data fetch error, using local defaults.");
            } finally {
                setLoading(false);
            }
        };
        fetchBuilderData();
    }, []);

    const handleSaveProfile = async (formData) => {
        setIsSaving(true);
        try {
            const res = await api.updateBuilderProfile(formData);
            if (res.success) {
                setProfile(prev => ({ ...prev, ...formData }));
                setIsEditModalOpen(false);
                showToast("Profile updated successfully!");
            }
        } catch (error) {
            setProfile(prev => ({ ...prev, ...formData }));
            setIsEditModalOpen(false);
            showToast("Updated profile locally.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleImgUpload = (e, target) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (ev) => {
            const url = ev.target.result;
            if (target === 'avatar') {
                setProfile(prev => ({ ...prev, avaImg: url }));
                await api.updateBuilderProfile({ avaImg: url }).catch(()=>{});
            } else {
                setProfile(prev => ({ ...prev, coverImg: url }));
                await api.updateBuilderProfile({ coverImg: url }).catch(()=>{});
            }
            showToast(`${target.charAt(0).toUpperCase() + target.slice(1)} updated!`);
        };
        reader.readAsDataURL(file);
    };

    const navTabs = [
        { id: 'Overview', icon: 'fa-solid fa-chart-line', label: 'Overview' },
        { id: 'Projects', icon: 'fa-solid fa-city', label: 'My Projects' },
        { id: 'Catalog', icon: 'fa-solid fa-couch', label: 'Asset Catalog' },
        { id: 'Settings', icon: 'fa-solid fa-cog', label: 'Account Settings' },
    ];

    if (loading) return <div className="builder-loading"><div className="spinner"></div><p>Synchronizing builder studio...</p></div>;

    return (
        <div className="builder-profile-page">
            <Toast message={toast.message} visible={toast.visible} />
            <BuilderNavbar profileLink="/builder" projectLabel="User Project" />
            
            <header className="builder-hero-section">
                <div className="builder-cover-area">
                    <img src={profile.coverImg} alt="Cover" className="cover-img" />
                    <button className="change-cover-btn" onClick={() => coverInputRef.current.click()}>
                        <i className="fa-solid fa-camera"></i> Edit Cover
                    </button>
                    <input type="file" ref={coverInputRef} hidden accept="image/*" onChange={(e) => handleImgUpload(e, 'cover')} />
                </div>
                
                <div className="builder-profile-header">
                    <div className="profile-avatar-box">
                        <img src={profile.avaImg} alt="Avatar" className="builder-avatar" />
                        <button className="edit-avatar-btn" onClick={() => fileInputRef.current.click()}>
                            <i className="fa-solid fa-pen"></i>
                        </button>
                        <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={(e) => handleImgUpload(e, 'avatar')} />
                    </div>
                    
                    <div className="builder-info-main">
                        <div className="title-row">
                            <h1>{profile.name}</h1>
                            <span className="builder-badge ver">Verified Partner</span>
                        </div>
                        <p className="company-text">{profile.company}</p>
                        <div className="builder-meta-row">
                            <span><i className="fa-solid fa-location-dot"></i> {profile.location}</span>
                            <span><i className="fa-solid fa-globe"></i> {profile.website}</span>
                            <span><i className="fa-solid fa-envelope"></i> {profile.email}</span>
                        </div>
                    </div>
                    
                    <div className="header-actions">
                        <button className="btn-primary" onClick={() => setIsEditModalOpen(true)}>
                            <i className="fa-solid fa-pen-to-square"></i> Edit Profile
                        </button>
                    </div>
                </div>
            </header>

            <main className="builder-profile-container">
                <div className="builder-sidebar-nav">
                    {navTabs.map(tab => (
                        <button 
                            key={tab.id} 
                            className={`nav-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <i className={tab.icon}></i>
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
                
                <div className="builder-content-area">
                    {activeTab === 'Overview' && (
                        <div className="tab-pane fadeIn">
                            <h2 className="pane-title">Dashboard Overview</h2>
                            <div className="builder-stats-grid">
                                <div className="builder-stat-card">
                                    <div className="stat-icon b-ic-1"><i className="fa-solid fa-city"></i></div>
                                    <div className="stat-data"><h3>{stats.totalProjects}</h3><p>Active Projects</p></div>
                                </div>
                                <div className="builder-stat-card">
                                    <div className="stat-icon b-ic-2"><i className="fa-solid fa-drafting-compass"></i></div>
                                    <div className="stat-data"><h3>{stats.totalDesigns}</h3><p>User Designs</p></div>
                                </div>
                                <div className="builder-stat-card">
                                    <div className="stat-icon b-ic-3"><i className="fa-solid fa-layer-group"></i></div>
                                    <div className="stat-data"><h3>{stats.totalMaterials}</h3><p>Materials Library</p></div>
                                </div>
                                <div className="builder-stat-card">
                                    <div className="stat-icon b-ic-4"><i className="fa-solid fa-couch"></i></div>
                                    <div className="stat-data"><h3>{stats.totalFurniture}</h3><p>Furniture Assets</p></div>
                                </div>
                            </div>

                            <section className="recent-activity-section">
                                <h3>Company Profile</h3>
                                <div className="builder-bio-card">
                                    <p>{profile.bio}</p>
                                    <div className="billing-info-mini">
                                        <div className="billing-tag">Enterprise Plan</div>
                                        <span>Next Billing: 28th April, 2026</span>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {activeTab === 'Projects' && (
                        <div className="tab-pane fadeIn">
                            <div className="pane-header">
                                <h2>Managed Projects</h2>
                                <button className="btn-outline">View All in Dashboard</button>
                            </div>
                            <div className="builder-projects-list">
                                <div className="empty-state">
                                    <i className="fa-solid fa-folder-tree"></i>
                                    <p>Go to your Main Dashboard for full project management capabilities.</p>
                                    <button className="btn-primary sm" onClick={() => window.location.href='/builder'}>Open Dashboard</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Settings' && (
                        <div className="tab-pane fadeIn">
                            <h2 className="pane-title">Account & Security</h2>
                            <div className="settings-grid">
                                <div className="settings-block">
                                    <h3>Login Settings</h3>
                                    <div className="settings-row">
                                        <div className="row-info"><h4>Password</h4><p>Last changed 12 days ago</p></div>
                                        <button className="btn-o-sm">Update</button>
                                    </div>
                                    <div className="settings-row">
                                        <div className="row-info"><h4>Two-Factor Authentication</h4><p>Recommended for account safety</p></div>
                                        <button className="btn-o-sm green">Enable</button>
                                    </div>
                                </div>
                                
                                <div className="settings-block">
                                    <h3>Subscription</h3>
                                    <div className="subscription-card">
                                        <div className="plan-name">BuildVision Elite</div>
                                        <div className="plan-price">₹12,499 <span>/month</span></div>
                                        <p>Access to all premium AI tools and exclusive builder textures.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Modal open={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Builder Profile">
                <BuilderProfileForm 
                    initial={profile} 
                    onSave={handleSaveProfile} 
                    onCancel={() => setIsEditModalOpen(false)}
                    isSaving={isSaving}
                />
            </Modal>
        </div>
    );
};

const BuilderProfileForm = ({ initial, onSave, onCancel, isSaving }) => {
    const [form, setForm] = useState({ ...initial });
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="builder-form-layout">
            <div className="form-grid">
                <div className="form-item"><label>Full Name</label><input name="name" value={form.name} onChange={handleChange} /></div>
                <div className="form-item"><label>Company Name</label><input name="company" value={form.company} onChange={handleChange} /></div>
                <div className="form-item"><label>Primary Email</label><input name="email" value={form.email} onChange={handleChange} /></div>
                <div className="form-item"><label>Phone Number</label><input name="phone" value={form.phone} onChange={handleChange} /></div>
                <div className="form-item"><label>Location</label><input name="location" value={form.location} onChange={handleChange} /></div>
                <div className="form-item"><label>Website</label><input name="website" value={form.website} onChange={handleChange} /></div>
                <div className="form-item full"><label>Bio</label><textarea name="bio" value={form.bio} onChange={handleChange} rows="3"></textarea></div>
            </div>
            <div className="form-footer">
                <button className="btn-outline" onClick={onCancel}>Cancel</button>
                <button className="btn-primary" onClick={() => onSave(form)} disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </div>
    );
};

export default BuilderProfile;
