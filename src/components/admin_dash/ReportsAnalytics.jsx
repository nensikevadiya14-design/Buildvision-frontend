import React, { useState, useEffect } from "react";
import api from "../../services/api";

function ReportsAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await api.getOverview();
      if (res.success) { setStats(res.data); setOffline(false); }
      else setOffline(true);
    } catch { setOffline(true); }
    setLoading(false);
  };

  const total = (stats?.totalFurniture||0) + (stats?.totalMaterials||0);

  return (
    <div className="reports-area">
      <div className="section-header">
        <h1>Reports & Analytics</h1>
        <p className="text-muted">Platform statistics and popular items.</p>
      </div>
      {offline && <div style={{background:'#fff3cd',border:'1px solid #ffc107',borderRadius:'12px',padding:'10px 16px',marginBottom:'16px',color:'#856404',fontSize:'13px'}}><i className="fas fa-wifi"></i> <strong>Offline mode</strong> — is the backend running?</div>}
      <div className="stats-grid">
        <div className="stat-card"><h3>Total Users</h3><div className="value">{loading?'...':stats?.totalUsers??0}</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>Registered on platform</div></div>
        <div className="stat-card"><h3>Total Projects</h3><div className="value">{loading?'...':stats?.totalProjects??0}</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>Submitted projects</div></div>
        <div className="stat-card"><h3>Furniture Items</h3><div className="value">{loading?'...':stats?.totalFurniture??0}</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>In furniture library</div></div>
        <div className="stat-card"><h3>Material Items</h3><div className="value">{loading?'...':stats?.totalMaterials??0}</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>In material library</div></div>
      </div>

      <div className="content-grid">
        <div className="glass-box">
          <div className="box-header"><h3>Monthly Growth</h3><button className="btn-small-premium" onClick={loadStats}><i className="fas fa-sync-alt"></i> Refresh</button></div>
          <div style={{height:'200px',background:'var(--bg-primary)',borderRadius:'15px',marginTop:'10px',padding:'20px',display:'flex',alignItems:'flex-end',justifyContent:'space-around'}}>
            {[40,60,45,80,55,90].map((h,i) => (
              <div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'8px'}}>
                <div style={{width:'32px',height:`${h*1.5}px`,background:'var(--accent)',borderRadius:'5px 5px 0 0'}}></div>
                <span style={{fontSize:'10px',color:'var(--text-muted)'}}>M{i+1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-box">
          <div className="box-header"><h3>Recent Projects</h3></div>
          <div className="admin-table-container">
            <table className="admin-table" style={{fontSize:'13px'}}>
              <thead><tr><th>Project</th><th>Location</th><th>Status</th></tr></thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="3" style={{textAlign:'center',color:'var(--text-muted)',padding:'20px'}}>Loading...</td></tr>
                ) : stats?.recentProjects?.length > 0 ? stats.recentProjects.map(p => (
                  <tr key={p._id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.location}</td>
                    <td><span style={{color:p.status==='Approved'?'var(--success)':p.status==='Rejected'?'var(--danger)':p.status==='Flagged'?'var(--warning)':'var(--text-muted)'}}>{p.status}</span></td>
                  </tr>
                )) : (
                  <tr><td colSpan="3" style={{textAlign:'center',color:'var(--text-muted)',padding:'20px'}}>No projects found yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ReportsAnalytics;
