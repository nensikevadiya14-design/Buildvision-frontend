import React, { useState, useEffect } from "react";

function BackupRestore() {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [progress, setProgress] = useState(0);

  const startBackup = () => {
    setIsBackingUp(true);
    setProgress(0);
  };

  useEffect(() => {
    let interval;
    if (isBackingUp && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsBackingUp(false);
            return 100;
          }
          return prev + 5;
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isBackingUp, progress]);

  return (
    <div className="glass-box wide">
      <div className="box-header">
        <h3>Cloud Backup & One-Click Restore</h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '10px' }}>
        <div style={{ background: 'var(--bg-primary)', padding: '20px', borderRadius: '16px' }}>
          <h4>⏰ Auto-Backup Scheduler</h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '10px 0' }}>Current: Every 6 hours to AWS S3</p>
          <select className="btn-outline" style={{ width: '100%', marginBottom: '10px' }}><option>Daily</option><option>Weekly</option></select>
          <button className="btn-primary" style={{ width: '100%' }}>Save Settings</button>
        </div>
        <div style={{ background: 'var(--bg-primary)', padding: '20px', borderRadius: '16px', position: 'relative', overflow: 'hidden' }}>
          <h4>📥 Export Full Dataset</h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '10px 0' }}>Encrypted .sql generation</p>
          
          {isBackingUp ? (
            <div style={{ marginTop: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px' }}>
                <span>Backing up...</span>
                <span>{progress}%</span>
              </div>
              <div style={{ height: '6px', background: 'var(--border)', borderRadius: '10px' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', borderRadius: '10px', transition: 'width 0.2s linear' }}></div>
              </div>
            </div>
          ) : (
            <>
              <button className="btn-outline" style={{ width: '100%', marginBottom: '10px' }} onClick={startBackup}>Generate Backup</button>
              <button className="btn-icon" style={{ width: '100%' }}><i className="fas fa-download"></i> Latest: 4 AM</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default BackupRestore;
