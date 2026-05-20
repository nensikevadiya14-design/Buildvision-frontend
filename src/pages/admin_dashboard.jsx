import '@fortawesome/fontawesome-free/css/all.min.css';
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import "../style/admin_dashboard.css";
import logoImg from "../assets/iamge/logo.png";
import adminAvatar from "../assets/admin_avatar.png";
import villaImg from "../assets/iamge/project/LakeView_Residency.jpeg";
import armchairImg from "../assets/velvet_armchair.png";
import woodTexture from "../assets/textures/wood.jpg";
import { Settings, Bell, Menu, X } from "lucide-react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Overview from "../components/admin_dash/Overview";
import UserManagement from "../components/admin_dash/UserManagement";
import ProjectReview from "../components/admin_dash/ProjectReview";
import FurnitureLibrary from "../components/admin_dash/FurnitureLibrary";
import MaterialLibrary from "../components/admin_dash/MaterialLibrary";
import ReportsAnalytics from "../components/admin_dash/ReportsAnalytics";
import ProfileSettings from "../components/admin_dash/ProfileSettings";
import FeedbackManagement from "../components/admin_dash/FeedbackManagement";
import UserProjectReview from "../components/admin_dash/UserProjectReview";


function Dashboard() {
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New project submitted', message: 'John Doe submitted a new residential project', time: '5 min ago', type: 'info', read: false },
    { id: 2, title: 'Payment received', message: 'Payment of $2,500 received for Villa Project', time: '1 hour ago', type: 'success', read: false },
    { id: 3, title: 'Meeting reminder', message: 'Team meeting scheduled for 3:00 PM', time: '2 hours ago', type: 'warning', read: false },
    { id: 4, title: 'System update', message: 'New features have been added to the system', time: '1 day ago', type: 'info', read: false },
  ]);

   // NAVIGATION
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState("Admin");
  const [adminEmail, setAdminEmail] = useState("");

  //  AUTH PROTECTION (FIXED)
  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode(token);

      if (decoded.role !== "admin") {
        navigate("/login");
      }

      setAdminName(decoded.name || decoded.email?.split('@')[0] || "Admin");
      setAdminEmail(decoded.email || "");

      // Fetch profile from DB to get real name
      (async () => {
        try {
          const profileRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/profile`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
          });
          const profileData = await profileRes.json();
          if (profileData.success && profileData.data) {
            if (profileData.data.name) setAdminName(profileData.data.name);
            if (profileData.data.email) setAdminEmail(profileData.data.email);
          }
        } catch (e) { console.error('Profile fetch error:', e); }
      })();

    } catch (err) {
      navigate("/login");
    }
  }, []);


  //  THEME
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
  }, []);

  //  CLOSE DROPDOWNS
 useEffect(() => {
  const handler = (e) => {
    // ignore clicks inside dropdown also
    if (!e.target.closest('.icon-btn-wrapper') && !e.target.closest('.dropdown')) {
      setShowNotifications(false);
      setShowSettings(false);
    }
  };

  document.addEventListener('click', handler);
  return () => document.removeEventListener('click', handler);
}, []);
  // LOGOUT FUNCTION (FIXED)
  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const menuItems = [
    { name: "Dashboard", icon: "fa-th-large" },
    { name: "Manage Users", icon: "fa-user-friends" },
    { name: "Manage Flat Projects", icon: "fa-project-diagram" },
    { name: "Manage User Project", icon: "fa-tasks" },
    { name: "Furniture Library", icon: "fa-couch" },
    { name: "Material Library", icon: "fa-layer-group" },
    { name: "Reports", icon: "fa-chart-bar" },
    { name: "User Feedback", icon: "fa-comments" },
    { name: "All Pages Data", icon: "fa-database" },
    { name: "Profile & Settings", icon: "fa-user-cog" },
  ];

  const handleAddUser = () => {
    setActiveSection("Manage Users");
    // Optionally, open a modal inside UserManagement
  };

  const renderSection = () => {
    switch (activeSection) {
      case "Dashboard": return <Overview setActiveSection={setActiveSection} />;
      case "Manage Users": return <UserManagement searchQuery={searchQuery} />;
      case "Manage Flat Projects": return <ProjectReview villaImg={villaImg} searchQuery={searchQuery} />;
      case "Manage User Project": return <UserProjectReview villaImg={villaImg} searchQuery={searchQuery} />;
      case "Furniture Library": return <FurnitureLibrary armchairImg={armchairImg} searchQuery={searchQuery} />;
      case "Material Library": return <MaterialLibrary woodTexture={woodTexture} searchQuery={searchQuery} />;
      case "Reports": return <ReportsAnalytics />;
      case "User Feedback": return <FeedbackManagement />;
      case "All Pages Data": return <AllPagesData />;
      case "Profile & Settings": return <ProfileSettings adminAvatar={adminAvatar} />;
      default: return <Overview />;
    }
  };

/* ─── HELPERS ─── */
const Spin = ({ text = "Loading from MongoDB…" }) => (
  <div className="spn"><i className="fas fa-circle-notch" />{text}</div>
);
const Err = ({ msg, onRetry }) => (
  <div className="aerr">
    <i className="fas fa-exclamation-triangle" />
    <span>Backend Error: {msg}</span>
    {onRetry && <button className="bt" style={{ marginLeft: "auto", background: "none", border: "none", color: "inherit", textDecoration: "underline", cursor: "pointer" }} onClick={onRetry}>Retry</button>}
  </div>
);

/* ─── ALL PAGES DATA ─── */
const AP_TABS = [
  { key: "projects", label: "Projects", icon: "fa-city" },
  { key: "templates", label: "Templates", icon: "fa-layer-group" },
  { key: "pricing", label: "Pricing Plans", icon: "fa-tags" },
  { key: "community", label: "Community Posts", icon: "fa-users" },
  { key: "offers", label: "Offers", icon: "fa-gift" },
];

function AllPagesData() {
  const [tab, setTab] = useState("projects");
  const [data, setData] = useState([]);
  const [loading, setL] = useState(true);
  const [err, setErr] = useState(null);
  const [q, setQ] = useState("");

  const fetchTab = useCallback(async (t) => {
    setL(true); setErr(null); setData([]);
    try {
      let res;
      switch (t) {
        case "projects": res = await api.getMainHomeProjects({}); break;
        case "templates": res = await api.getMainHomeTemplates({}); break;
        case "pricing": res = await api.getMainHomePricing(); break;
        case "community": res = await api.getMainHomeCommunity({}); break;
        case "offers": res = await api.getMainHomeOffers(); break;
        case "feedback": res = await api.getFeedback(); break;
        default: res = { data: [] };
      }
      setData(res.data || []);
    } catch (e) { setErr(e.message); }
    setL(false);
  }, []);

  useEffect(() => { fetchTab(tab); }, [tab, fetchTab]);

  const switchTab = (t) => { setTab(t); setQ(""); };

  const filtered = data.filter(item => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return JSON.stringify(item).toLowerCase().includes(s);
  });

  const renderProjects = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 20 }}>
      {filtered.map((p, i) => (
        <div className="bc fup" key={p._id || i} style={{ animationDelay: `${i * 0.06}s` }}>
          <div className={`bst ${p.status || "ongoing"}`}>{p.status || "ongoing"}</div>
          <div className="bi"><img src={p.mainImage || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600"} alt={p.name} /></div>
          <div className="bb">
            <div className="bc-hd"><h3>{p.name}</h3></div>
            <div className="bc-loc"><i className="fas fa-map-marker-alt" /> {p.location}</div>
            <div className="bc-grid">
              <div className="bc-ti"><span>Type</span><strong>{p.type}</strong></div>
              <div className="bc-ti"><span>Floors</span><strong>{p.floors}</strong></div>
              <div className="bc-ti"><span>Apartments</span><strong>{p.apartments}</strong></div>
              <div className="bc-ti"><span>Price</span><strong>₹{(p.price || 0).toLocaleString("en-IN")}</strong></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTemplates = () => (
    <div className="fgr">
      {filtered.map((t, i) => (
        <div className="fcrd fup" key={t._id || i} style={{ animationDelay: `${i * 0.06}s` }}>
          <div className="fcrd-i"><img src={t.image || "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=600"} alt={t.name} /></div>
          <div className="fcrd-b">
            <h4>{t.name}</h4>
            <p>{t.description}</p>
            <div className="bc-grid">
              <div className="bc-ti"><span>Category</span><strong>{t.category}</strong></div>
              <div className="bc-ti"><span>Price</span><strong>${t.price}</strong></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPricing = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
      {filtered.map((p, i) => (
        <div className="glass fup" key={p._id || i} style={{ animationDelay: `${i * 0.06}s`, border: p.popular || p.isPopular ? "2px solid var(--accent)" : undefined }}>
          <h3 style={{ fontFamily: "'Playfair Display',serif", marginBottom: 4 }}>{p.name}</h3>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 36, fontWeight: 800, color: "var(--accent)", marginBottom: 4 }}>${p.price}<span style={{ fontSize: 14, fontWeight: 400, color: "var(--text-muted)" }}>{p.period}</span></div>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>{p.description}</p>
          <ul style={{ listStyle: "none", padding: 0, fontSize: 13 }}>
            {(p.features || []).map((f, fi) => <li key={fi} style={{ padding: "6px 0", borderBottom: "1px solid var(--border-light)", display: "flex", alignItems: "center", gap: 8 }}><i className="fas fa-check" style={{ color: "var(--accent)", fontSize: 11 }} />{f}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );

  const renderCommunity = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {filtered.map((c, i) => (
        <div className="glass fup" key={c._id || i} style={{ animationDelay: `${i * 0.06}s` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, overflow: "hidden" }}>
              {c.authorAvatar && c.authorAvatar.startsWith('http') ? <img src={c.authorAvatar} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} /> : (c.authorAvatar || c.author?.[0] || "?")}
            </div>
            <div>
              <strong style={{ fontSize: 15 }}>{c.title}</strong>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>by {c.author} · {c.category} · <i className="fas fa-heart" style={{ color: "#e74c3c", marginRight: 3 }} />{c.likes || 0} likes</div>
            </div>
          </div>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{c.content}</p>
        </div>
      ))}
    </div>
  );

  const renderOffers = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 20 }}>
      {filtered.map((o, i) => (
        <div className="glass fup" key={o._id || i} style={{ animationDelay: `${i * 0.06}s`, borderLeft: `5px solid ${o.color || "var(--accent)"}` }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {o.image && <img src={o.image} alt={o.title} style={{ width: 70, height: 70, borderRadius: 14, objectFit: "cover" }} />}
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 17, marginBottom: 4 }}>{o.title}</h3>
              <div style={{ fontSize: 22, fontWeight: 800, color: o.color || "var(--accent)", fontFamily: "'Playfair Display',serif" }}>{o.highlight}</div>
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>{o.description}</p>
              <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10 }}>
                <code style={{ background: "var(--bg-tertiary)", padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700, letterSpacing: 1, border: "1px dashed var(--border)" }}>{o.code}</code>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderFeedback = () => (
    <div className="tw">
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Message</th><th>Date</th></tr></thead>
        <tbody>
          {filtered.length ? filtered.map((f, i) => (
            <tr key={f._id || i}>
              <td><strong>{f.name}</strong></td>
              <td style={{ color: "var(--accent)" }}>{f.email}</td>
              <td style={{ maxWidth: 300 }}>{f.message}</td>
              <td style={{ whiteSpace: "nowrap", color: "var(--text-muted)", fontSize: 12 }}>{new Date(f.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
            </tr>
          )) : <tr><td colSpan={4} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No feedback found</td></tr>}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    if (loading) return <Spin text={`Loading ${AP_TABS.find(t => t.key === tab)?.label}…`} />;
    if (err) return <Err msg={err} onRetry={() => fetchTab(tab)} />;
    if (!filtered.length) return (
      <div className="est"><i className="fas fa-inbox" /><h3>No Data Found</h3><p>{q ? "Try a different search term." : "No records in MongoDB for this section yet."}</p></div>
    );
    switch (tab) {
      case "projects": return renderProjects();
      case "templates": return renderTemplates();
      case "pricing": return renderPricing();
      case "community": return renderCommunity();
      case "offers": return renderOffers();
      default: return null;
    }
  };

  return (
    <div>
      <div className="pg-hd">
        <div><h1>All Pages Data</h1><div className="sub">Live data from all MainHome pages — stored in MongoDB</div></div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{filtered.length} records</span>
          <button className="btn-refresh" onClick={() => fetchTab(tab)} title="Refresh"><i className="fas fa-sync-alt" /></button>
        </div>
      </div>

      <div className="p-pills" style={{ marginBottom: 24 }}>
        {AP_TABS.map(t => (
          <button key={t.key} className={`p-pill ${tab === t.key ? "active" : ""}`} onClick={() => switchTab(t.key)}>
            <i className={`fas ${t.icon}`} style={{ marginRight: 6 }} />{t.label}
          </button>
        ))}
      </div>

      <div className="sb2 fup" style={{ animationDelay: "0.1s", marginBottom: 24 }}>
        <i className="fas fa-search" style={{ color: "var(--text-muted)", marginRight: 10 }} />
        <input placeholder={`Search ${AP_TABS.find(t => t.key === tab)?.label}…`} value={q} onChange={e => setQ(e.target.value)} />
        {q && <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0 }} onClick={() => setQ("")}><i className="fas fa-times" /></button>}
      </div>

      {renderContent()}
    </div>
  );
}

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  const unreadCount = notifications.filter(n => !n.read).length
  const markAllRead = () => {setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
     );
      };

     const dismissNotif = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      };
  return (
    <div className="dashboard">
      <ToastContainer />

      {/* SIDEBAR */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <h2 className="sidebar-logo">
          <img src={logoImg} alt="logo" className="logo-img" />
          BuildVision
        </h2>
        <ul>
          {menuItems.map((item) => (
            <li
              key={item.name}
              className={activeSection === item.name ? "active" : ""}
              onClick={() => { setActiveSection(item.name); if (window.innerWidth < 768) setSidebarOpen(false); }}
            >
              <i className={`fas ${item.icon}`}></i> {item.name}
            </li>
          ))}
        </ul>
        <div className="bottom-menu">
          <li onClick={() => { if (window.confirm("Are you sure you want to logout?")) handleLogout(); }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </li>
        </div>
      </div>

      {/* MAIN */}
      <div className="main">
        {/* TOPBAR */}
        <div className="topbar">
          {/* Search */}
          <div className="search-container">
            <input
              type="text"
              placeholder="Search..."
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === "") setSearchQuery("");
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setSearchQuery(searchInput);
              }}
            />
            <button className="search-btn" onClick={() => setSearchQuery(searchInput)}>
              <i className="fas fa-search"></i>
            </button>
          </div>

          <div className="topbar-title">
            <div className="hero-text">BuildVision Admin</div>
          </div>

          <div className="top-actions">
            <div className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </div>
            <div className="header-icons">
            {/* Notifications */}
            <div className="icon-btn-wrapper">
              <div className={`icon-btn ${showNotifications ? 'active' : ''}`}
               onClick={(e) => {
                e.stopPropagation();
                setShowNotifications(!showNotifications);
                setShowSettings(false);
              }}>                <Bell size={18} />
                {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
              </div>
              {showNotifications && (
                <div
                className="dropdown notifications-dropdown"
                onClick={(e) => e.stopPropagation()}
              >
                  <div className="dropdown-header">
                    <strong>Notifications</strong>
                    <span className="mark-all-read" onClick={markAllRead}>Mark all as read</span>
                  </div>
                  <div className="dropdown-content">
                    {notifications.length > 0 ? notifications.map(n => (
                      <div key={n.id} className="notification-item" style={{ opacity: n.read ? 0.6 : 1 }}>
                        <div className={`notification-indicator ${n.type}`}></div>
                        <div className="notification-content">
                          <div className="notification-header">
                            <strong>{n.title}</strong>
                            <span className="notification-time">{n.time}</span>
                          </div>
                          <p className="notification-message">{n.message}</p>
                          <div className="notification-actions">
                            <button className="notification-btn primary" onClick={() => { setActiveSection("Dashboard"); setShowNotifications(false); }}>View</button>
                            <button className="notification-btn secondary" onClick={() => dismissNotif(n.id)}>Dismiss</button>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <i className="fas fa-bell-slash" style={{ fontSize: '24px', marginBottom: '8px', display: 'block' }}></i>
                        No notifications
                      </div>
                    )}
                  </div>
                  <div className="dropdown-footer">
                    <button className="view-all-btn" onClick={() => setShowNotifications(false)}>Close</button>
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="icon-btn-wrapper">
              <div className={`icon-btn ${showSettings ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); setShowNotifications(false); }}>
                <Settings size={18} />
              </div>
              {showSettings && (
                <div className="dropdown settings-dropdown glass-box">
                  <div className="dropdown-header"><strong>Settings</strong></div>
                  <div className="dropdown-content">
                    <div className="settings-section">
                      <h4>Account</h4>
                      <div className="drop-link" onClick={() => { setActiveSection("Profile & Settings"); setShowSettings(false); }}>
                        <i className="fas fa-user-circle"></i> Profile Settings
                      </div>
                      <div className="drop-link" onClick={() => { alert("Security settings — coming soon!"); setShowSettings(false); }}>
                        <i className="fas fa-shield-alt"></i> Security
                      </div>
                      <div className="drop-link" onClick={() => { alert("Notification preferences — coming soon!"); setShowSettings(false); }}>
                        <i className="fas fa-bell"></i> Notification Preferences
                      </div>
                    </div>
                    <div className="settings-section">
                      <h4>System</h4>
                      <div className="drop-link" onClick={() => { setActiveSection("Reports"); setShowSettings(false); }}>
                        <i className="fas fa-chart-bar"></i> Reports & Analytics
                      </div>
                      <div className="drop-link" onClick={() => { alert("Backup & Restore — coming soon!"); setShowSettings(false); }}>
                        <i className="fas fa-database"></i> Backup & Restore
                      </div>
                    </div>
                  </div>
                  <div className="dropdown-footer">
                    <div className="drop-link danger" onClick={() => { if (window.confirm("Are you sure you want to logout?")) { setShowSettings(false); handleLogout(); } }}>
                      <i className="fas fa-sign-out-alt"></i> Logout
                    </div>
                  </div>
                </div>
              )}
            </div>
            </div>

            {/* Admin Profile */}
            <div className="admin-profile" onClick={() => setActiveSection("Profile & Settings")}>
              <img src={adminAvatar} alt="avatar" />
              <span>{adminName}</span>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="content-area">
          {renderSection()}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
