import React, { useState, useEffect } from "react";

function SystemMonitoring() {
  const [metrics, setMetrics] = useState({
    cpu: 18,
    ram: 4.2,
    api: {
      auth: 12,
      projects: 28,
      assets: 142
    }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        cpu: Math.max(5, Math.min(95, prev.cpu + (Math.random() * 10 - 5))),
        ram: Math.max(2, Math.min(15.5, prev.ram + (Math.random() * 0.4 - 0.2))),
        api: {
          auth: Math.max(8, Math.min(50, prev.api.auth + (Math.random() * 4 - 2))),
          projects: Math.max(15, Math.min(100, prev.api.projects + (Math.random() * 10 - 5))),
          assets: Math.max(80, Math.min(500, prev.api.assets + (Math.random() * 20 - 10)))
        }
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="monitoring-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
      <div className="glass-box">
        <h3>Server Performance</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
              <span>CPU Core Usage</span> 
              <span style={{ color: metrics.cpu > 80 ? 'var(--danger)' : 'inherit' }}>{metrics.cpu.toFixed(1)}%</span>
            </div>
            <div style={{ height: '8px', background: 'var(--border)', borderRadius: '10px' }}>
              <div style={{ width: `${metrics.cpu}%`, height: '100%', background: metrics.cpu > 80 ? 'var(--danger)' : 'var(--success)', borderRadius: '10px', transition: 'width 0.5s ease' }}></div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
              <span>RAM allocation</span> 
              <span>{metrics.ram.toFixed(1)} GB / 16 GB</span>
            </div>
            <div style={{ height: '8px', background: 'var(--border)', borderRadius: '10px' }}>
              <div style={{ width: `${(metrics.ram / 16) * 100}%`, height: '100%', background: 'var(--info)', borderRadius: '10px', transition: 'width 0.5s ease' }}></div>
            </div>
          </div>
        </div>
      </div>
      <div className="glass-box">
        <h3>API Status (Endpoint Ping)</h3>
        <div style={{ marginTop: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span>/api/v1/auth</span> 
            <span style={{ color: 'var(--success)' }}>{metrics.api.auth.toFixed(0)}ms <i className="fas fa-check"></i></span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span>/api/v1/projects</span> 
            <span style={{ color: 'var(--success)' }}>{metrics.api.projects.toFixed(0)}ms <i className="fas fa-check"></i></span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
            <span>/api/v1/assets</span> 
            <span style={{ color: metrics.api.assets > 200 ? 'var(--warning)' : 'var(--success)' }}>
              {metrics.api.assets.toFixed(0)}ms {metrics.api.assets > 200 ? <i className="fas fa-clock"></i> : <i className="fas fa-check"></i>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SystemMonitoring;
