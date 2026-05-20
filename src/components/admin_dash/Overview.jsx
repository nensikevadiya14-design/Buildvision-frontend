import React, { useState, useEffect } from "react";
import api from "../../services/api";

function Overview({ setActiveSection }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState("Users");
  const [backendOnline, setBackendOnline] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await api.getOverview();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error("Overview Fetch Error", err);
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOverview(); }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  const usersPath = "M0,130 C50,120 100,140 150,110 C200,80 250,90 300,60 C350,30 400,40 400,40";
  const projectsPath = "M0,140 C50,145 100,130 150,120 C200,110 250,115 300,105 C350,95 400,100 400,100";

  return (
    <div className="overview-premium">
      {/* Header section from pic */}
      <div className="overview-header-pic">
        <div className="header-left">
          <h1 className="greeting-main">{greeting}, Admin!</h1>
          <h2 className="section-title-sub">Dashboard</h2>
        </div>
        <div className="header-right">
          <div className="header-meta">
            <p className="meta-text">Overall system summary and activity.</p>
            <div className="header-btns">
              <button className="btn-pic-primary" onClick={() => setActiveSection('Manage Users')}>+ New User</button>
              <button className="btn-pic-primary" onClick={() => setActiveSection('Manage Flat Projects')}>+ New Project</button>
            </div>
          </div>
        </div>
      </div>

      <div className="stats-grid-pic">
        {[
          { title: 'TOTAL USERS', val: stats?.totalUsers ?? 0, icon: 'fa-users', color: '#8b5a3c', status: 'Live from database' },
          { title: 'TOTAL PROJECTS', val: stats?.totalProjects ?? 0, icon: 'fa-project-diagram', color: '#2d5016', status: 'Live from database' },
          { title: 'FURNITURE ITEMS', val: stats?.totalFurniture ?? 0, icon: 'fa-couch', color: '#2c4a8b', status: 'Live from database' },
          { title: 'MATERIAL ITEMS', val: stats?.totalMaterials ?? 0, icon: 'fa-layer-group', color: '#8b5a00', status: 'Live from database' },
        ].map(s => (
          <div className="stat-card-pic" key={s.title}>
            <div className="card-icon" style={{ color: s.color }}>
              <i className={`fas ${s.icon}`}></i>
            </div>
            <div className="card-info">
              <span className="card-label">{s.title}</span>
              <span className="card-value">{loading ? '...' : s.val}</span>
            </div>
            <div className="card-status">
               <i className="fas fa-circle status-dot"></i>
               {s.status}
            </div>
          </div>
        ))}
      </div>

      <div className="content-grid-pic">
        <div className="glass-box-pic chart-box-pic">
          <div className="box-header-pic">
            <h3>Platform Growth</h3>
            <div className="box-actions-pic">
              <button className={`tab-btn-pic ${chartType === "Users" ? "active" : ""}`} onClick={() => setChartType("Users")}>Users</button>
              <button className={`tab-btn-pic ${chartType === "Projects" ? "active" : ""}`} onClick={() => setChartType("Projects")}>Projects</button>
            </div>
          </div>
          <div className="chart-container-pic">
            <svg viewBox="0 0 400 150" className="chart-svg-pic">
              <defs>
                <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a3785a" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#a3785a" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path d={chartType === "Users" ? usersPath : projectsPath} fill="none" stroke="#a3785a" strokeWidth="3" strokeLinecap="round" />
              <path d={`${chartType === "Users" ? usersPath : projectsPath} L400,150 L0,150 Z`} fill="url(#chartGrad)" />
            </svg>
          </div>
        </div>

        <div className="glass-box-pic activity-box-pic">
          <div className="box-header-pic">
            <h3>Recent Users</h3>
            <button className="refresh-btn-pic" onClick={fetchOverview}>
               <i className="fas fa-sync-alt"></i> Refresh
            </button>
          </div>
          <div className="activity-list-pic">
            {loading ? <p className="loading-text">Loading...</p>
              : stats?.recentUsers?.length > 0 ? stats.recentUsers.map(u => (
                <div className="user-item-pic" key={u._id}>
                  <div className="user-avatar-pic">
                    <i className="fas fa-user"></i>
                  </div>
                  <div className="user-details-pic">
                    <p className="user-name-pic">New user: <strong>{u.name}</strong></p>
                    <span className="user-email-pic">{u.email}</span>
                  </div>
                </div>
              )) : (
                <div className="empty-activity-pic">No recent activity</div>
              )}
          </div>
        </div>
      </div>

      <div className="glass-box-pic wide-pic">
        <div className="box-header-pic">
          <h3>Pending Projects</h3>
          <button className="refresh-btn-pic" onClick={fetchOverview}>Refresh</button>
        </div>
        <div className="pendency-list-pic">
          {loading ? <p className="loading-text">Loading...</p>
            : stats?.recentProjects?.filter(p => p.status === 'Pending').length > 0
              ? stats.recentProjects.filter(p => p.status === 'Pending').map(p => (
                <div className="pendency-item-pic" key={p._id}>
                  <div className="pendency-info-pic">
                    <strong>{p.name}</strong>
                    <p>{p.location}</p>
                  </div>
                  <button className="view-btn-pic" onClick={() => setActiveSection('Manage Flat Projects')}>Review</button>
                </div>
              ))
              : (
                <div className="empty-state-pic">
                  <i className="fas fa-check-circle"></i>
                  <p>Everything is up to date!</p>
                </div>
              )}
        </div>
      </div>
    </div>
  );

}
export default Overview;
