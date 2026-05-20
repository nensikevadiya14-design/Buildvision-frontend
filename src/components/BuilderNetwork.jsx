import React, { useState } from "react";

function BuilderNetwork({ searchQuery = "" }) {
  const [builders, setBuilders] = useState([
    { id: 1, name: "EcoHomes Construction", company: "EcoHomes Ltd", regDate: "Jan 2024", projects: 15, status: "Approved" },
    { id: 2, name: "Urban Steel Builders", company: "Urban Steel Corp", regDate: "Mar 2023", projects: 8, status: "Approved" },
    { id: 3, name: "Skyline Structures", company: "Skyline Inc", regDate: "Nov 2023", projects: 2, status: "Pending" },
    { id: 4, name: "Heritage Restorations", company: "Heritage Group", regDate: "Jun 2022", projects: 24, status: "Approved" },
  ]);

  const filteredBuilders = builders.filter(builder => 
    builder.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    builder.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const setStatus = (id, status) => {
    setBuilders(prev => prev.map(b => 
      b.id === id ? { ...b, status: status } : b
    ));
  };

  const deleteBuilder = (id) => {
    if (window.confirm("Are you sure you want to delete this builder?")) {
      setBuilders(prev => prev.filter(b => b.id !== id));
    }
  };

  return (
    <>
      <div className="section-header">
        <h1>Manage Builders</h1>
        <p className="text-muted">Approve, block or delete builder accounts.</p>
      </div>
      <div className="glass-box wide">
      <div className="box-header">
        <h3>Manage Builders</h3>
      </div>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Builder Name</th>
              <th>Company Name</th>
              <th>Registration Date</th>
              <th>Projects Uploaded</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBuilders.length > 0 ? (
              filteredBuilders.map(builder => (
                <tr key={builder.id}>
                  <td><strong>{builder.name}</strong></td>
                  <td>{builder.company}</td>
                  <td>{builder.regDate}</td>
                  <td style={{ textAlign: 'center' }}><strong>{builder.projects}</strong></td>
                  <td><span className={`status-badge ${builder.status.toLowerCase()}`}>{builder.status}</span></td>
                  <td>
                    <div className="action-btns">
                      {builder.status === "Pending" && (
                        <button className="btn-icon" title="Approve" style={{ color: 'var(--success)' }} onClick={() => setStatus(builder.id, 'Approved')}>
                           <i className="fas fa-check-circle"></i>
                        </button>
                      )}
                      <button 
                        className="btn-icon" 
                        title={builder.status === "Blocked" ? "Unblock" : "Block"} 
                        onClick={() => setStatus(builder.id, builder.status === "Blocked" ? 'Approved' : 'Blocked')}
                        style={{ color: builder.status === "Blocked" ? 'var(--success)' : 'var(--warning)' }}
                      >
                        <i className={`fas ${builder.status === "Blocked" ? "fa-user-check" : "fa-user-slash"}`}></i>
                      </button>
                      <button 
                        className="btn-icon" 
                        title="Delete Builder" 
                        style={{ color: 'var(--danger)' }}
                        onClick={() => deleteBuilder(builder.id)}
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                  No builders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}

export default BuilderNetwork;
