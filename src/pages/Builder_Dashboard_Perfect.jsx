import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import logoImg from "../assets/iamge/logo.png";
import api from "../services/api";


// Helper functions for API calls (using the imported api service)
const GET  = (path) => api.customGet(path);
const POST = (path, data) => api.customPost(path, data);
const PUT  = (path, data) => api.customPut ? api.customPut(path, data) : api.customPost(path, { ...data, _method: 'PUT' }); // Fallback if customPut missing
const DEL  = (path) => api.customDel ? api.customDel(path) : api.customPost(path, { _method: 'DELETE' });

// Global logout function
const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
};

/* ─── STYLES ────────────────────────────────────── */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@300;400;500;600;700&display=swap');
:root {
  --bg-primary: #f8f6f2;
  --bg-secondary: #ffffff;
  --bg-tertiary: #fcfaf8;
  --text-primary: #1c1812;
  --text-secondary: #000000;
  --text-muted: #8c7a6b;
  --accent: #a3785a;
  --accent-light: #c29d82;
  --accent-dark: #664630;
  --accent-glow: rgba(163, 120, 90, 0.12);
  --border: #e0d5c8;
  --border-light: #ede4d9;
  --card-shadow: 0 12px 48px rgba(28, 24, 18, 0.08);
  --table-header: #f2ebe1;
  --transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  --r: 12px;
  --r2: 18px;
  --danger: #8b2c2c;
  --danger-bg: #ffeaea;
  --success: #2d5016;
  --success-bg: #e8f5e8;
  --info: #2c4a8b;
  --info-bg: #e6f0ff;
  --warning: #8b5a00;
  --warning-bg: #fef4e6;
  --sh: var(--card-shadow);
  --sh2: 0 20px 60px rgba(28, 24, 18, 0.12);
  --tr: var(--transition);
}
*{margin:0;padding:0;box-sizing:border-box;}
body{background:var(--bg-primary);color:var(--text-primary);font-family:'Inter',sans-serif;overflow-x:hidden;}
.bv{display:flex;min-height:100vh;}
.bv-main{flex:1;display:flex;flex-direction:column;min-width:0;background:var(--bg-primary);padding:40px 60px;overflow-y:auto;}
.sidebar { width: 260px; min-width: 260px; background: var(--bg-secondary); padding: 30px 22px; border-right: 1px solid var(--border); display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; z-index: 300; transition: var(--tr); box-shadow: 2px 0 10px rgba(44, 36, 22, 0.05); }
.sidebar.closed { margin-left: -260px; }
.sidebar-logo { display:flex; align-items:center; gap:12px; font-family:'Playfair Display', serif; font-size:26px; color: var(--text-secondary); margin-bottom:50px; font-weight: 700; }
.logo-img { width:42px; height:42px; object-fit:contain; }
.sidebar ul { list-style:none; flex: 1; }
.sidebar li { padding:12px 16px; margin-bottom:6px; border-radius:12px; cursor:pointer; display:flex; align-items:center; gap:12px; font-size:14px; font-weight: 500; color: var(--text-primary); transition: var(--tr); border: 1px solid transparent; }
.sidebar li i { width: 20px; text-align: center; color: var(--accent); opacity: 0.7; }
.sidebar li:hover { background: var(--bg-tertiary); color: var(--accent-dark); border-color: var(--border-light); transform: translateX(4px); }
.sidebar li.active { background: linear-gradient(135deg, var(--accent), var(--accent-light)); color: white; box-shadow: 0 4px 15px var(--accent-glow); font-weight: 600; }
.sidebar li.active i { color: white; opacity: 1; }
.bottom-menu { margin-top: auto; padding-top: 20px; border-top: 1px solid var(--border-light); }
.topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 30px; position: relative; z-index: 200; gap: 20px; }
.topbar-title { position: absolute; left: 50%; transform: translateX(-50%); text-align: center; }
.search-container { display: flex; align-items: center; height: 45px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 12px; padding: 0 16px; width: 350px; transition: var(--tr); }
.search-container:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
.search-container input { border: none; background: transparent; outline: none; font-size: 14px; color: var(--text-primary); width: 100%; }
.top-actions { display: flex; align-items: center; gap: 15px; }
.header-icons { display: flex; align-items: center; gap: 10px; }
.icon-btn-wrapper { position: relative; }
.icon-btn { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 12px; background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-muted); cursor: pointer; transition: var(--tr); position: relative; }
.icon-btn:hover, .icon-btn.active { background: var(--accent); color: white; border-color: var(--accent); box-shadow: 0 4px 12px var(--accent-glow); }
.badge { position: absolute; top: 8px; right: 8px; min-width: 18px; height: 18px; background: var(--accent-dark); color: white; border-radius: 50%; border: 2px solid var(--bg-secondary); font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; padding: 0 4px; }
.dropdown { position: absolute; top: 52px; right: 0; width: 300px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 16px; box-shadow: var(--sh2); z-index: 9999; overflow: hidden; border-top: 3px solid var(--accent); animation: slideDown 0.3s ease; }
@keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
.dropdown-header { padding: 15px 18px; border-bottom: 1px solid var(--border-light); font-weight: 700; font-size: 14px; display: flex; justify-content: space-between; }
.drop-item { padding: 12px 18px; display: flex; gap: 12px; border-bottom: 1px solid var(--border-light); cursor: pointer; transition: var(--tr); }
.drop-item:hover { background: var(--bg-tertiary); }
.drop-link { padding: 12px 18px; display: flex; align-items: center; gap: 12px; font-size: 14px; cursor: pointer; transition: var(--tr); color: var(--text-primary); }
.drop-link:hover { background: var(--bg-tertiary); color: var(--accent); }
.admin-profile { display: flex; align-items: center; gap: 10px; background: var(--bg-tertiary); padding: 5px 14px; border-radius: 30px; border: 1px solid var(--border); cursor: pointer; transition: var(--tr); height: 42px; }
.admin-profile-icon { width: 32px; height: 32px; border-radius: 50%; background: #8B4513; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0; }
.admin-profile span { font-size: 14px; font-weight: 600; }
.menu-toggle { display: none; cursor: pointer; color: var(--text-muted); transition: var(--tr); }
@media (max-width: 1024px) { .menu-toggle { display: block; } .topbar-title { display: none; } .search-container { width: 200px; } }
.bv-cnt { flex: 1; }
.pg-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:30px;}
.pg-hd h1{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:var(--text-primary);}
.pg-hd .sub{font-size:14px;color:var(--text-muted);margin-top:5px;}
.srow{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;margin-bottom:35px;}
.sc{background:var(--bg-secondary);border-radius:20px;border:1px solid var(--border-light);box-shadow:var(--sh);padding:24px;transition:var(--tr);}
.sc:hover{transform:translateY(-5px);box-shadow:var(--sh2);border-color:var(--accent);}
.sc-ic{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:18px;font-size:18px;}
.sc .lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:var(--text-muted);margin-bottom:10px;}
.sc .val{font-family:'Playfair Display',serif;font-size:42px;font-weight:700;line-height:1;}
.glass{background:var(--bg-secondary);border-radius:20px;border:1px solid var(--border-light);box-shadow:var(--sh);padding:28px;}
.glass h3{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;margin-bottom:20px;}
.btn-p{background:var(--accent);color:#fff;padding:12px 24px;border-radius:12px;border:none;font-weight:600;cursor:pointer;transition:var(--tr);font-size:14px;display:inline-flex;align-items:center;gap:8px;}
.btn-p:hover{background:var(--accent-dark);transform:translateY(-2px);box-shadow:0 8px 25px var(--accent-glow);}
.btn-o{background:transparent;border:1px solid var(--border);color:var(--text-primary);padding:11px 22px;border-radius:12px;cursor:pointer;transition:var(--tr);font-weight:500;font-size:14px;display:inline-flex;align-items:center;gap:8px;}
.btn-o:hover{background:var(--bg-tertiary);border-color:var(--accent);color:var(--accent);}
.btn-d{background:var(--danger-bg);color:var(--danger);border:1px solid transparent;padding:11px 22px;border-radius:12px;cursor:pointer;transition:var(--tr);font-weight:600;font-size:14px;display:inline-flex;align-items:center;gap:8px;}
.btn-d:hover{background:var(--danger);color:#fff;}
.tw{border-radius:20px;border:1px solid var(--border-light);overflow:hidden;}
table{width:100%;border-collapse:collapse;background:var(--bg-secondary);}
thead th{background:var(--bg-tertiary);padding:15px 20px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--text-muted);font-weight:700;}
tbody td{padding:18px 20px;border-bottom:1px solid var(--border-light);font-size:14px;}
.sb2{display:flex;align-items:center;height:45px;background:var(--bg-tertiary);border:1px solid var(--border);border-radius:12px;padding:0 16px;margin-bottom:24px;transition:var(--tr);}
.sb2:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-glow);}
.sb2 input{border:none;background:transparent;outline:none;font-size:14px;color:var(--text-primary);width:100%;}
.mb{position:fixed;inset:0;background:rgba(28,24,18,0.6);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(5px);}
.mo{background:var(--bg-secondary);border-radius:24px;padding:35px;width:100%;max-width:550px;box-shadow:0 30px 100px rgba(0,0,0,0.3);border:1px solid var(--border);max-height:90vh;overflow-y:auto;}
.fi2 label{font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;display:block;}
.fi2 input,.fi2 select,.fi2 textarea{padding:12px 16px;border-radius:12px;border:1.5px solid var(--border-light);background:var(--bg-tertiary);color:var(--text-primary);outline:none;transition:var(--tr);font-size:14px;width:100%;}
.fi2 input:focus,.fi2 select:focus{border-color:var(--accent);background:var(--bg-secondary);box-shadow:0 0 0 4px var(--accent-glow);}
.uz{border:2px dashed var(--border);border-radius:24px;padding:60px 40px;text-align:center;transition:var(--tr);cursor:pointer;background:var(--bg-tertiary);}
.uz:hover{border-color:var(--accent);background:var(--accent-glow);}
.uz i{font-size:48px;color:var(--accent);margin-bottom:15px;}
.uz h3{font-family:'Playfair Display',serif;font-size:24px;margin-bottom:10px;}
.fpr{display:flex;align-items:center;gap:18px;padding:15px 0;border-bottom:1px solid var(--border-light);}
.fpt{width:70px;height:56px;border-radius:12px;overflow:hidden;flex-shrink:0;background:var(--bg-tertiary);}
.fpt img{width:100%;height:100%;object-fit:cover;}
.fpi strong{display:block;font-size:14px;margin-bottom:4px;}
.fpi span{font-size:12px;color:var(--text-muted);}
.fp-tag{display:inline-block;font-size:10px;font-weight:700;padding:3px 10px;border-radius:20px;background:var(--info-bg);color:var(--info);margin-top:6px;}
.tabs{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;}
.fg2{display:grid;grid-template-columns:1fr 1fr;gap:15px;}
.fc{background:var(--bg-tertiary);border-radius:16px;padding:18px;text-align:center;border:1px solid var(--border);transition:var(--tr);cursor:pointer;}
.fc:hover,.fc.sel{border-color:var(--accent);transform:translateY(-3px);box-shadow:var(--sh);}
.fc.sel{background:var(--accent-glow);}
.fim{height:90px;border-radius:10px;overflow:hidden;margin-bottom:12px;}
.fim img{width:100%;height:100%;object-fit:cover;}
.mg{display:flex;flex-direction:column;gap:12px;}
.mc{display:flex;align-items:center;gap:15px;background:var(--bg-tertiary);padding:15px;border-radius:14px;border:1px solid var(--border);cursor:pointer;transition:var(--tr);}
.mc:hover,.mc.sel{border-color:var(--accent);background:var(--accent-glow);}
.ms{width:44px;height:44px;border-radius:10px;flex-shrink:0;border:1px solid var(--border);}
.tc{background:var(--bg-tertiary);border-radius:16px;padding:15px;border:1px solid var(--border);cursor:pointer;transition:var(--tr);border-left:5px solid transparent;display:flex;align-items:center;gap:15px;}
.tc:hover,.tc.sel{border-left-color:var(--accent);background:var(--accent-glow);}
.tci{width:60px;height:60px;border-radius:10px;overflow:hidden;}
.tci img{width:100%;height:100%;object-fit:cover;}
.ap{border-radius:18px;overflow:hidden;position:relative;}
.ap img{width:100%;height:240px;object-fit:cover;display:block;}
.apo{position:absolute;inset:0;background:linear-gradient(to top,rgba(28,24,18,0.65),transparent);display:flex;align-items:flex-end;padding:20px;}
.apo p{color:#fff;font-size:15px;font-weight:600;}
.bc{background:var(--bg-secondary);border-radius:20px;border:1px solid var(--border-light);box-shadow:var(--sh);overflow:hidden;display:flex;flex-direction:column;}
.bi{height:190px;position:relative;}
.bi img{width:100%;height:100%;object-fit:cover;display:block;}
.bb{padding:24px;}
.dc{background:var(--bg-secondary);border-radius:20px;border:1px solid var(--border-light);box-shadow:var(--sh);overflow:hidden;transition:var(--tr);}
.dc:hover{transform:translateY(-5px);box-shadow:var(--sh2);}
.di{height:200px;overflow:hidden;position:relative;}
.di img{width:100%;height:100%;object-fit:cover;transition:var(--tr);}
.dc:hover .di img{transform:scale(1.05);}
.dov{position:absolute;inset:0;background:rgba(28,24,18,0.5);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;opacity:0;transition:var(--tr);}
.dc:hover .dov{opacity:1;}
.db{padding:20px;}
.dbtns{display:flex;gap:10px;margin-top:20px;}
.bc{background:var(--bg-secondary);border-radius:20px;border:1px solid var(--border-light);box-shadow:var(--sh);overflow:hidden;display:flex;flex-direction:column;transition:var(--tr);position:relative;}
.bc:hover{transform:translateY(-8px);box-shadow:var(--sh2);border-color:var(--accent);}
.bi{height:180px;position:relative;overflow:hidden;}
.bi img{width:100%;height:100%;object-fit:cover;transition:var(--tr);}
.bc:hover .bi img{transform:scale(1.05);}
.bb{padding:20px;}
.bst{position:absolute;top:15px;right:15px;padding:6px 12px;border-radius:30px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.3);color:#fff;z-index:2;}
.bst.active{background:rgba(39,174,96,0.8);}
.bst.completed{background:rgba(41,128,185,0.8);}
.bst.planned{background:rgba(139,76,47,0.8);}
.bst.b-s{background:rgba(52,73,94,0.85);}
.bst.b-p{background:rgba(142,68,173,0.85);}
.bst.b-g{background:rgba(39,174,96,0.85);}

.bc-hd{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;}
.bc-hd h3{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;margin:0;}
.bc-loc{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-muted);margin-bottom:15px;}
.bc-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:15px;}
.bc-ti{background:var(--bg-tertiary);padding:8px;border-radius:10px;border:1px solid var(--border-light);text-align:center;}
.bc-ti span{display:block;font-size:10px;text-transform:uppercase;color:var(--text-muted);margin-bottom:2px;}
.bc-ti strong{font-size:13px;color:var(--text-primary);}
.pcw{position:relative;height:220px;border-radius:20px;overflow:hidden;}
.pcw img{width:100%;height:100%;object-fit:cover;}
.pce{position:absolute;top:15px;right:15px;background:rgba(255,255,255,0.2);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.4);padding:8px 16px;border-radius:10px;color:#fff;cursor:pointer;font-size:13px;}
.pol{display:flex;align-items:flex-end;gap:20px;padding:0 30px;margin-top:-60px;position:relative;z-index:10;margin-bottom:30px;}
.pav{width:120px;height:120px;position:relative;}
.pav img{width:100%;height:100%;border-radius:24px;border:5px solid var(--bg-secondary);box-shadow:var(--sh2);object-fit:cover;}
.pn h1{font-family:'Playfair Display',serif;font-size:28px;font-weight:700;margin-bottom:8px;}
.gcrd{background:var(--bg-secondary);border-radius:20px;padding:28px;border:1px solid var(--border-light);box-shadow:var(--sh);margin-bottom:20px;}
.gh{margin-bottom:25px;}
.gh h3{font-size:18px;font-weight:700;margin-bottom:5px;}
.gh p{font-size:13px;color:var(--text-muted);}
.so{display:flex;flex-direction:column;gap:12px;}
.sop{background:var(--bg-tertiary);padding:15px 18px;border-radius:14px;border:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center;}
.sop h4{font-size:14px;font-weight:700;}
.sop p{font-size:12px;color:var(--text-muted);}
.bt{background:transparent;border:none;color:var(--accent);font-weight:700;cursor:pointer;font-size:14px;text-decoration:underline;}
.ab{background:var(--bg-tertiary);padding:18px;border-radius:14px;font-size:14px;line-height:1.8;color:var(--text-muted);margin-bottom:20px;}
.plc{background:var(--accent);border-radius:18px;padding:25px;color:#fff;}
.plc .pln{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;opacity:0.8;margin-bottom:10px;}
.plc .plp{font-family:'Playfair Display',serif;font-size:36px;font-weight:700;}
.tw2{position:fixed;bottom:30px;right:30px;z-index:9999;display:flex;flex-direction:column;gap:12px;}
.toast{background:var(--text-primary);color:#fff;border-radius:14px;padding:15px 22px;box-shadow:0 10px 30px rgba(0,0,0,0.2);display:flex;align-items:center;gap:12px;font-size:14px;}
.est{text-align:center;padding:80px 30px;color:var(--text-muted);}
.est i{font-size:48px;opacity:0.2;margin-bottom:20px;display:block;}
.est h3{font-family:'Playfair Display',serif;font-size:24px;color:var(--text-primary);margin-bottom:10px;}
.spn{display:flex;align-items:center;justify-content:center;padding:80px;color:var(--text-muted);gap:15px;font-size:15px;}
.spn i{color:var(--accent);font-size:28px;animation:spin 1s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.aerr{background:var(--danger-bg);border:1px solid var(--danger);border-radius:14px;padding:18px 24px;color:var(--danger);margin-bottom:20px;display:flex;align-items:center;gap:12px;font-size:14px;}
.btn-refresh { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: var(--bg-tertiary); border: 1px solid var(--border); cursor: pointer; transition: var(--tr); color: var(--text-muted); }
.btn-refresh:hover { background: var(--accent); color: #fff; border-color: var(--accent); }
.btn-refresh:hover i { animation: rotate 0.8s ease-in-out; }
@keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes fup { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.fup { animation: fup 0.6s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(163, 120, 90, 0.4); } 70% { box-shadow: 0 0 0 15px rgba(163, 120, 90, 0); } 100% { box-shadow: 0 0 0 0 rgba(163, 120, 90, 0); } }
.pulse { animation: pulse 2s infinite; }
.studio-grid { display: grid; grid-template-columns: 320px 1fr; gap: 24px; min-height: 600px; }
.studio-side { display: flex; flex-direction: column; gap: 20px; }
.studio-main { background: var(--bg-secondary); border-radius: 24px; border: 1px solid var(--border-light); box-shadow: var(--sh); overflow: hidden; display: flex; flex-direction: column; }
.studio-preview { flex: 1; position: relative; background: var(--bg-tertiary); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.studio-preview img { width: 100%; height: 100%; object-fit: cover; transition: var(--tr); }
.studio-overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 30px; background: linear-gradient(to top, rgba(28,24,18,0.8), transparent); color: #fff; transform: translateY(100%); transition: var(--tr); }
.studio-main:hover .studio-overlay { transform: translateY(0); }
.param-box { background: var(--bg-secondary); border-radius: 20px; border: 1px solid var(--border-light); padding: 20px; box-shadow: var(--sh); }
.param-box h4 { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); margin-bottom: 15px; }
.param-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--border-light); font-size: 13px; }
.param-row:last-child { border-bottom: none; }
.icon-circle { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #e0d5c8; color: #a3785a; border: none; cursor: pointer; transition: var(--tr); font-size: 14px; }
.icon-circle:hover { background: var(--accent); color: white; transform: scale(1.1); }
.icon-circle.delete { background: #fee2e2; color: #ef4444; }
.icon-circle.delete:hover { background: #ef4444; color: white; }
.fgr { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
.fcrd { background: var(--bg-secondary); border-radius: 20px; border: 1px solid var(--border-light); shadow: var(--sh); overflow: hidden; transition: var(--tr); display: flex; flex-direction: column; position: relative; }
.fcrd:hover { transform: translateY(-8px); box-shadow: var(--sh2); border-color: var(--accent); }
.fcrd-i { height: 160px; position: relative; overflow: hidden; }
.fcrd-i img { width: 100%; height: 100%; object-fit: cover; transition: var(--tr); }
.fcrd:hover .fcrd-i img { transform: scale(1.05); }
.fcrd-b { padding: 18px; }
.fcrd-b h4 { font-family: 'Playfair Display', serif; font-size: 16px; margin-bottom: 5px; }
.fcrd-b p { font-size: 12px; color: var(--text-muted); margin-bottom: 12px; }
.p-actions button { flex: 1; }
.bg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 20px; }
.p-card { background: var(--bg-secondary); border-radius: 20px; border: 1px solid var(--border-light); box-shadow: var(--sh); overflow: hidden; display: flex; flex-direction: column; transition: var(--tr); }
.p-card:hover { transform: translateY(-6px); box-shadow: var(--sh2); border-color: var(--accent); }
.p-card-i { position: relative; overflow: hidden; }
.p-card-i img { width: 100%; height: 100%; object-fit: cover; display: block; transition: var(--tr); }
.p-card:hover .p-card-i img { transform: scale(1.05); }
.p-card-b { padding: 20px; display: flex; flex-direction: column; flex: 1; }
.p-card-b h3 { font-family: 'Playfair Display', serif; font-size: 17px; font-weight: 700; margin-bottom: 6px; }
.p-card-l { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted); margin-bottom: 16px; }
.p-info-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; border-top: 1px solid var(--border-light); padding-top: 12px; }
.p-info-item { display: flex; justify-content: space-between; align-items: center; font-size: 13px; padding: 4px 0; }
.p-info-item span { color: var(--text-muted); }
.p-info-item strong { color: var(--accent-dark); font-weight: 700; }
.p-footer { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; background: var(--bg-tertiary); border-radius: 14px; margin-bottom: 14px; border: 1px solid var(--border-light); }
.p-footer-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); }
.p-footer-val { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--accent); }
.p-actions { display: flex; gap: 10px; margin-top: auto; }

.lib-g { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 24px; }
.lib-col { background: var(--bg-secondary); border-radius: 24px; border: 1px solid var(--border-light); padding: 32px; box-shadow: var(--sh); }
.lib-hd { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; font-family: 'Playfair Display', serif; font-size: 22px; }
.lib-hd i { color: var(--accent); font-size: 24px; opacity: 0.8; }
.p-pills { display: flex; gap: 10px; margin-bottom: 24px; overflow-x: auto; padding-bottom: 5px; }
.p-pill { padding: 8px 20px; border-radius: 50px; border: 1px solid var(--border-light); background: #fff; font-size: 13px; cursor: pointer; transition: var(--tr); white-space: nowrap; }
.p-pill:hover { border-color: var(--accent); color: var(--accent); }
.p-pill.active { background: var(--accent); color: #fff; border-color: var(--accent); box-shadow: 0 4px 12px var(--accent-glow); }
.f-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
.f-card { background: var(--bg-tertiary); border-radius: 16px; padding: 16px; border: 1px solid var(--border-light); transition: var(--tr); }
.f-card:hover { transform: translateY(-4px); border-color: var(--accent); box-shadow: var(--sh); }
.f-card-i { height: 130px; border-radius: 12px; overflow: hidden; margin-bottom: 12px; }
.f-card-i img { width: 100%; height: 100%; object-fit: cover; }
.f-card-b { text-align: center; }
.f-card-b strong { display: block; font-size: 15px; margin-bottom: 4px; }
.f-card-b span { color: var(--accent); font-weight: 600; font-size: 14px; }
.m-list { display: flex; flex-direction: column; gap: 12px; }
.m-row { display: flex; align-items: center; gap: 16px; padding: 16px; background: var(--bg-tertiary); border-radius: 16px; border: 1px solid var(--border-light); transition: var(--tr); cursor: pointer; }
.m-row:hover { border-color: var(--accent); transform: translateX(5px); }
.m-swatch { width: 50px; height: 50px; border-radius: 10px; flex-shrink: 0; box-shadow: inset 0 0 0 1px rgba(0,0,0,0.05); }
.m-info h4 { font-size: 15px; margin-bottom: 2px; }
.m-info p { font-size: 12px; color: var(--text-muted); }
.uz{border:2px dashed var(--border);border-radius:24px;padding:60px 40px;text-align:center;transition:var(--tr);cursor:pointer;background:var(--bg-tertiary);display:flex;flex-direction:column;align-items:center;gap:10px;}
.uz:hover{border-color:var(--accent);background:var(--accent-glow);transform:translateY(-2px);}
.uz i{font-size:40px;color:var(--accent);opacity:0.6;}
.uz.drag{border-color:var(--accent);background:var(--accent-glow);border-style:solid;}
.ic-br{background:rgba(163,120,90,0.1);color:var(--accent);}
.ic-or{background:rgba(245,166,35,0.1);color:#f5a623;}
.ic-gr{background:rgba(39,174,96,0.1);color:#27ae60;}
.ic-bl{background:rgba(41,128,185,0.1);color:#2980b9;}
.trend { font-size: 12px; margin-top: 10px; display: flex; align-items: center; gap: 4px; }
.trend.up { color: #27ae60; }
.fi { display: flex; align-items: flex-start; gap: 15px; padding: 16px 0; border-bottom: 1px solid var(--border-light); transition: var(--tr); }
.fi:last-child { border-bottom: none; }
.fi-ic { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 14px; }
.fi-b strong { display: block; font-size: 14px; margin-bottom: 3px; }
.fi-b span { font-size: 12px; color: var(--text-muted); }
.g2 { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
/* PROFILE PREMIUM */
.profile-header-premium { background: var(--bg-secondary); border-radius: 24px; border: 1px solid var(--border-light); overflow: hidden; box-shadow: var(--sh); margin-bottom: 24px; }
.pcw { position: relative; height: 180px; }
.pcov { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.3)); }
.pce { position: absolute; top: 15px; right: 15px; background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.4); padding: 8px 16px; border-radius: 10px; color: #fff; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 8px; }
.pol { display: flex; align-items: flex-end; gap: 24px; padding: 0 32px 32px; margin-top: -50px; position: relative; z-index: 10; }
.pav { width: 120px; height: 120px; position: relative; border-radius: 50% !important; border: 5px solid var(--bg-secondary); box-shadow: var(--sh2); background: #eee; }
.pav img { width: 100%; height: 100%; border-radius: 50% !important; object-fit: cover; }
.pae { position: absolute; bottom: 5px; right: 5px; width: 34px; height: 34px; background: var(--accent); color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; border: 2px solid white; box-shadow: var(--sh); }
.pn h1 { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; margin-bottom: 8px; }
.pbr { display: flex; gap: 8px; }
.pb { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
.pb.gold { background: #fdf6e3; color: #b58900; border: 1px solid #eee8d5; }
.pb.gr { background: #e8f5e9; color: #2e7d32; border: 1px solid #c8e6c9; }
.phb { margin-left: auto; display: flex; gap: 10px; padding-bottom: 8px; }
.pgr { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.gcrd { background: var(--bg-secondary); border-radius: 20px; padding: 28px; border: 1px solid var(--border-light); box-shadow: var(--sh); margin-bottom: 24px; }
.gh { margin-bottom: 20px; }
.gh h3 { font-size: 17px; font-weight: 700; margin-bottom: 4px; }
.gh p { font-size: 12px; color: var(--text-muted); }
.fi2 { margin-bottom: 16px; }
.fi2 label { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 8px; }
.fi2 input { width: 100%; padding: 12px 16px; border-radius: 12px; border: 1.5px solid var(--border-light); background: var(--bg-tertiary); font-size: 14px; transition: var(--tr); }
.fi2 input:focus { border-color: var(--accent); background: #fff; box-shadow: 0 0 0 4px var(--accent-glow); outline: none; }
.plc { background: linear-gradient(135deg, var(--accent), var(--accent-light)); border-radius: 20px; padding: 24px; color: #fff; margin-bottom: 16px; position: relative; overflow: hidden; }
.pln { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8; margin-bottom: 8px; }
.plp { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 800; margin-bottom: 4px; }
.plr { font-size: 13px; opacity: 0.9; }
.sop { background: var(--bg-tertiary); padding: 16px; border-radius: 14px; border: 1px solid var(--border-light); display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.sop:last-child { margin-bottom: 0; }
.sop h4 { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
.sop p { font-size: 12px; color: var(--text-muted); }
.a-p { background: var(--bg-tertiary); padding: 16px; border-radius: 14px; border: 1px solid var(--border-light); font-size: 14px; line-height: 1.6; }
.a-p strong { display: block; margin-bottom: 4px; color: var(--text-primary); }
`;

/* ─── HOOKS ─────────────────────────────────────── */
// Using react-toastify instead of custom hooks

/* ─── SHARED COMPONENTS ─────────────────────────── */
function Modal({ open, onClose, title, children, width=500 }) {
  if (!open) return null;
  return (
    <div className="mb" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="mo" style={{ maxWidth:width }}>
        <div className="mo-t">
          <h2>{title}</h2>
          <button className="ic-b" onClick={onClose}><i className="fas fa-times"/></button>
        </div>
        {children}
      </div>
    </div>
  );
}
const Spin = ({ text="Loading workspace…" }) => (
  <div className="spn"><i className="fas fa-circle-notch"/>{text}</div>
);
const Err = ({ msg, onRetry }) => (
  <div className="aerr">
    <i className="fas fa-exclamation-triangle"/>
    <span>Backend Error: {msg}</span>
    {onRetry && <button className="bt" style={{ marginLeft:"auto" }} onClick={onRetry}>Retry</button>}
  </div>
);

/* ─── GLOBAL SEARCH ─────────────────────────────── */
function GlobalSearch({ onNav }) {
  const [q, setQ]   = useState("");
  const [open, setOpen] = useState(false);
  const [res, setRes]   = useState([]);
  const [hl, setHl]     = useState(-1);
  const [busy, setBusy] = useState(false);
  const inp = useRef(); const wrap = useRef(); const tmr = useRef();

  const PAGES = [
    { label:"Dashboard",nav:"dashboard",icon:"fa-th-large",cls:"page" },
    { label:"Projects", nav:"projects", icon:"fa-city",    cls:"proj" },
    { label:"Floor Plans",nav:"floorplan",icon:"fa-drafting-compass",cls:"plan" },
    { label:"Furniture",nav:"furniture",icon:"fa-couch",  cls:"page" },
    { label:"AI Design",nav:"ai",       icon:"fa-robot",  cls:"page" },
    { label:"Budgets",  nav:"budget",   icon:"fa-calculator",cls:"bud" },
    { label:"User Designs",nav:"userdesigns",icon:"fa-palette",cls:"dsgn" },
    { label:"Profile",  nav:"profile",  icon:"fa-user-cog",cls:"page" },
  ];

  useEffect(() => {
    if (!q.trim()) { setRes([]); return; }
    setBusy(true);
    clearTimeout(tmr.current);
    tmr.current = setTimeout(async () => {
      try { const d = await api.customGet(`/dashboard/search?q=${encodeURIComponent(q)}`); setRes(d.data); }
      catch { setRes([]); }
      setBusy(false);
    }, 280);
  }, [q]);

  const go = item => { onNav(item.nav); setQ(""); setOpen(false); setHl(-1); };
  const list = q.trim() ? res : PAGES;

  useEffect(() => {
    const h = e => {
      if (!open) return;
      if (e.key==="ArrowDown")  { e.preventDefault(); setHl(v => Math.min(v+1,list.length-1)); }
      else if (e.key==="ArrowUp"){ e.preventDefault(); setHl(v => Math.max(v-1,0)); }
      else if (e.key==="Enter" && hl>=0) { e.preventDefault(); go(list[hl]); }
      else if (e.key==="Escape") { setOpen(false); inp.current?.blur(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, hl, list]);

  useEffect(() => {
    const h = e => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const H = txt => {
    if (!q) return txt;
    const i = txt.toLowerCase().indexOf(q.toLowerCase());
    if (i===-1) return txt;
    return <>{txt.slice(0,i)}<mark style={{ background:"rgba(139,76,47,.18)",color:"var(--accent)",borderRadius:3,fontWeight:700,padding:"0 1px" }}>{txt.slice(i,i+q.length)}</mark>{txt.slice(i+q.length)}</>;
  };

  const icCls = c => c==="proj"?"ic-br":c==="bud"?"ic-or":c==="dsgn"?"ic-gr":"ic-bl";

  return (
    <div className="bv-sw" ref={wrap}>
      <div className={`bv-si${open?" open":""}`}>
        <input ref={inp} placeholder="Search projects, designs, budgets…" value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); setHl(-1); }}
          onFocus={() => setOpen(true)} autoComplete="off"/>
        {q && <button className="sx" onClick={() => { setQ(""); inp.current?.focus(); }}><i className="fas fa-times"/></button>}
      </div>
      {open && (
        <div className="sd">
          {!q.trim() ? (
            <>
              <div className="sd-hd"><span>Quick Navigation</span></div>
              {PAGES.map((p,i) => (
                <div key={i} className={`sr${hl===i?" hl":""}`} onClick={() => go(p)} onMouseEnter={() => setHl(i)}>
                  <div className={`sr-ic ${icCls(p.cls)}`}><i className={`fas ${p.icon}`}/></div>
                  <div className="sr-b"><strong>{p.label}</strong><span>Navigate to page</span></div>
                  <span className={`sr-t ${p.cls}`}>Page</span>
                </div>
              ))}
              <div className="sd-ft"><span>Start typing to search MongoDB</span><span><kbd>↑</kbd><kbd>↓</kbd>&nbsp;<kbd>↵</kbd></span></div>
            </>
          ) : list.length > 0 ? (
            <>
              <div className="sd-hd"><span>Results for "{q}"</span><span>{list.length} found</span></div>
              {list.map((item,i) => (
                <div key={item.id||i} className={`sr${hl===i?" hl":""}`} onClick={() => go(item)} onMouseEnter={() => setHl(i)}>
                  <div className={`sr-ic ${icCls(item.cls)}`}><i className={`fas ${item.icon}`}/></div>
                  <div className="sr-b"><strong>{H(item.label)}</strong><span>{H(item.sub)}</span></div>
                  <span className={`sr-t ${item.cls}`}>{item.type}</span>
                </div>
              ))}
              <div className="sd-ft"><span>Click to navigate</span><span><kbd>Esc</kbd> close</span></div>
            </>
          ) : (
            <div className="sd-empty"><i className="fas fa-search"/><p>No results for "<strong>{q}</strong>"</p></div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── OVERVIEW ──────────────────────────────────── */
function Overview({ onNav, toast }) {
  const [stats, setStats]  = useState(null);
  const [act, setAct]      = useState([]);
  const [loading, setL]    = useState(true);
  const [err, setErr]      = useState(null);

  const load = useCallback(async () => {
    setL(true); setErr(null);
    try {
      const s = await api.customGet('/dashboard/stats');
      const actRes = await api.customGet('/dashboard/activity');
      if (s.success) {
        setStats(s.data);
      }
      if (actRes.success) setAct(actRes.data || []);
    } catch(e) { setErr(e.message); }
    setL(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  if (loading) return <Spin/>;
  if (err)     return <Err msg={err} onRetry={load}/>;

  return (
    <div>
      <div className="pg-hd">
        <div><h1>Builder Dashboard</h1></div>
        <div style={{ display:"flex", gap:10 }}>
          <button className="btn-refresh" onClick={load} title="Refresh Data From MongoDB"><i className="fas fa-sync-alt"/></button>
          <button className="btn-p" onClick={() => onNav("projects")}><i className="fas fa-plus"/>Add Project</button>
          <button className="btn-o" onClick={() => onNav("floorplan")}><i className="fas fa-upload"/>Upload Plan</button>
        </div>
      </div>
      <div className="srow">
        {stats && Object.values(stats).map((s,i) => (
          <div className="sc fup" key={i} style={{ animationDelay: `${i*0.1}s` }}>
            <div className={`sc-ic ${s.ic || icCls(s.lbl)}`}><i className={`fas ${s.icon}`}/></div>
            <div className="lbl">{s.lbl}</div>
            <div className="val">{s.val}</div>
            <div className="trend up"><i className="fas fa-caret-up"/> 12% <span style={{ color:"var(--text-muted)", fontWeight:400 }}>vs last month</span></div>
          </div>
        ))}
      </div>
      <div className="g2">
        <div className="glass">
          <h3>📋 Recent Activity&nbsp;<span style={{ fontSize:12, fontFamily:"'DM Sans',sans-serif", fontWeight:400, color:"var(--muted)" }}>({act.length})</span></h3>
          {act.length ? act.map((a,i) => (
            <div className="fi" key={a._id||i}>
              <div className={`fi-ic ${a.color}`}><i className={`fas ${a.icon}`}/></div>
              <div className="fi-b">
                <strong>{a.text}</strong>
                <span>{new Date(a.createdAt).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</span>
              </div>
            </div>
          )) : <p style={{ color:"var(--muted)", fontSize:13 }}>No activity yet. Add a project!</p>}
        </div>
        <div>
          <div className="glass" style={{ marginBottom:16 }}>
            <h3>⚡ Quick Actions</h3>
            {[
              { icon:"fa-plus",             label:"New Project",      sec:"projects"    },
              { icon:"fa-cloud-upload-alt", label:"Upload Floor Plan",sec:"floorplan"   },
              { icon:"fa-couch",            label:"Browse Furniture", sec:"furniture"   },
              { icon:"fa-robot",            label:"AI Design studio", sec:"ai"          },
              { icon:"fa-calculator",       label:"View Budgets",     sec:"budget"      },
            ].map((q,i) => (
              <button key={i} className="btn-o" onClick={() => onNav(q.sec)} 
                style={{ width:"100%", justifyContent:"flex-start", marginBottom:10, padding:"14px 18px", borderRadius:14, border:"1.5px solid var(--border-light)" }}>
                <i className={`fas ${q.icon}`} style={{ color:"var(--accent)", width:20, fontSize:15 }}/>
                <span style={{ fontWeight:600 }}>{q.label}</span>
                <i className="fas fa-chevron-right" style={{ marginLeft:"auto", fontSize:10, opacity:0.3 }}/>
              </button>
            ))}
          </div>
          <div className="glass">
            <h3>🏗 Project Snapshot</h3>
            <img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&auto=format&fit=crop"
              alt="project" style={{ width:"100%", height:130, objectFit:"cover", borderRadius:12, marginBottom:12 }}/>
            <p style={{ fontSize:13, color:"var(--muted)" }}>
              {stats ? `${stats.projects.val} projects · ${stats.floorplans.val} plans · ${stats.designs.val} designs in MongoDB.` : "Loading…"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── PROJECT MANAGEMENT ────────────────────────── */
function ProjectManagement({ toast }) {
  const getBrochure = (projectName) => {
    if (projectName === "Shree Sadan") return "/shree_Sadan.pdf";
    if (projectName === "Venus Planet") return "/venus_planet.pdf";
    if (projectName === "Lakeside Villas" || projectName === "Lakeside") return "/Casa-Lakeside_copy.pdf";
    return null;
  };

  const [projects, setP] = useState([]);
  const [loading, setL]  = useState(true);
  const [saving, setSv]  = useState(false);
  const [err, setErr]    = useState(null);
  const [q, setQ]        = useState("");
  const [modal, setM]    = useState(null);
  const [view, setV]     = useState(null);
  const [form, setF]     = useState({ name:"", location:"", size:"", rooms:"", status:"Active" });

  const load = useCallback(async () => {
    setL(true); setErr(null);
    try { 
      const res = await api.getBuilderProjects(); 
      const fetchedData = res.data || (Array.isArray(res) ? res : []);
      
      // Core projects we always want to show
      const defaults = [
        { _id: "default-1", name: 'Shree Sadan', location: 'Vasna, 132 Ft Ring Road', size: '120 Units', rooms: '2BHK', status: 'ONGOING', img: '/assets/iamge/project/Shree Sadan.jpg' },
        { _id: "default-2", name: 'Venus Planet', location: 'Shela, Ahmedabad', size: '250 Units', rooms: '3BHK', status: 'ONGOING', img: '/assets/iamge/project/Venus Planet.jpg' },
        { _id: "default-3", name: 'Lakeside Villas', location: 'Surat', size: '20 Villas', rooms: '4BHK', status: 'UPCOMING', img: '/assets/iamge/project/LakeView_Residency.jpeg' },
      ];

      // Merge defaults with fetched data, avoiding duplicates if any exist in DB
      const merged = [...defaults];
      fetchedData.forEach(p => {
        if (!defaults.some(d => d.name === p.name)) {
          merged.push(p);
        }
      });

      setP(merged);
    }
    catch(e) { 
      console.error("Fetch projects failed:", e);
      setErr(e.message); 
      // Still show defaults even on error
      setP([
        { _id: "default-1", name: 'Shree Sadan', location: 'Vasna, 132 Ft Ring Road', size: '120 Units', rooms: '2BHK', status: 'ONGOING', img: '/assets/iamge/project/Shree Sadan.jpg' },
        { _id: "default-2", name: 'Venus Planet', location: 'Shela, Ahmedabad', size: '250 Units', rooms: '3BHK', status: 'ONGOING', img: '/assets/iamge/project/Venus Planet.jpg' },
        { _id: "default-3", name: 'Lakeside Villas', location: 'Surat', size: '20 Villas', rooms: '4BHK', status: 'UPCOMING', img: '/assets/iamge/project/LakeView_Residency.jpeg' },
      ]);
    }
    setL(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = (projects || [])
    .filter(p => p && (
      p.name?.toLowerCase().includes(q.toLowerCase()) ||
      p.location?.toLowerCase().includes(q.toLowerCase())
    ));

  const openAdd  = () => { setF({ name:"", location:"", size:"", rooms:"", status:"Active", img:"" }); setM("add"); };
  const openEdit = p => { setF({ ...p }); setM("edit"); };

  const save = async () => {
    if (!form.name.trim()) { toast("Project name required!", "err"); return; }
    setSv(true);
    try {
      if (modal==="add") {
        const d = await api.createBuilderProject(form);
        setP(p => [d.data, ...p]);
        toast.success("Project saved successfully!");
      } else {
        if (form._id && form._id.toString().startsWith("default-")) {
          const { _id, ...cleanForm } = form;
          const d = await api.createBuilderProject(cleanForm);
          setP(p => p.map(x => x._id===form._id ? d.data : x));
          toast.success("Project saved successfully!");
        } else {
          const d = await api.updateBuilderProject(form._id, form);
          setP(p => p.map(x => x._id===form._id ? d.data : x));
          toast.success("Project updated successfully!");
        }
      }
      setM(null);
    } catch(e) { toast(e.message, "err"); }
    setSv(false);
  };

   const del = async id => {
    if (id && id.toString().startsWith("default-")) {
      setP(p => p.filter(x => x._id!==id));
      toast.warn("Default card removed from view.");
      return;
    }
    try { await api.deleteBuilderProject(id); setP(p => p.filter(x => x._id!==id)); toast.warn("Project deleted."); }
    catch(e) { toast.error(e.message); }
  };

  if (loading) return <Spin/>;

  return (
    <div>
      <div className="pg-hd">
        <div><h1>Manage Flat Projects</h1></div>
        <div style={{ display:"flex", gap:10 }}>
          <button className="btn-refresh" onClick={load} title="Sync Projects"><i className="fas fa-sync-alt"/></button>
          <button className="btn-p" onClick={openAdd}><i className="fas fa-plus"/>Add New Project</button>
        </div>
      </div>
      {err && <Err msg={err} onRetry={load}/>}
      <div className="sb2 fup" style={{ animationDelay:"0.1s" }}><input placeholder="Search by name or location…" value={q} onChange={e => setQ(e.target.value)}/></div>
      
      <div className="srow" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
        {filtered.length ? filtered.map((p,i) => (
          <div className="bc fup" key={p._id} style={{ animationDelay: `${(i+2)*0.1}s` }} onClick={() => setV(p)}>
            <div className="bi">
              <img src={p.img || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600"} alt={p.name}/>
            </div>
            <div className="bb" style={{ padding: "18px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <h3 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Playfair Display', serif" }}>{p.name}</h3>
                <div style={{ display: "flex", gap: "8px" }}>
                  {getBrochure(p.name) && (
                    <button 
                      className="icon-circle" 
                      style={{ background: "#e8f5e8", color: "#2e7d32" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        const link = document.createElement('a');
                        link.href = getBrochure(p.name);
                        link.download = getBrochure(p.name).split('/').pop();
                        link.click();
                      }}
                      title="Download Brochure"
                    >
                      <i className="fa-solid fa-file-pdf"></i>
                    </button>
                  )}
                  <button className="icon-circle" onClick={(e) => { e.stopPropagation(); setV(p); }} title="Details"><i className="fas fa-cube"/></button>
                  <button className="icon-circle delete" onClick={(e) => { e.stopPropagation(); if(confirm("Delete this project?")) del(p._id); }} title="Delete"><i className="fas fa-trash"/></button>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                <span style={{ fontSize: "10px", fontWeight: "700", padding: "4px 10px", borderRadius: "4px", background: "var(--bg-tertiary)", color: "var(--text-muted)", textTransform: "uppercase" }}>{p.rooms}</span>
                <span style={{ fontSize: "10px", fontWeight: "700", padding: "4px 10px", borderRadius: "4px", background: p.status?.toLowerCase()==='upcoming' ? "var(--info-bg)" : "var(--success-bg)", color: p.status?.toLowerCase()==='upcoming' ? "var(--info)" : "var(--success)", textTransform: "uppercase" }}>{p.status}</span>
              </div>
            </div>
          </div>
        )) : (
          <div className="est" style={{ gridColumn:"1/-1" }}>
            <i className="fas fa-folder-open"/>
            <h3>No Projects Found</h3>
            <p>Try a different search or add a new project to MongoDB.</p>
          </div>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setM(null)} title={modal==="add"?"Add New Project":"Edit Project"}>
        <div className="fg">
          <div className="fi2"><label>Project Name *</label><input placeholder="e.g. Skyline Residence" value={form.name} onChange={e => setF(p => ({...p,name:e.target.value}))}/></div>
          <div className="fi2"><label>Location</label><input placeholder="e.g. Downtown, Ahmedabad" value={form.location} onChange={e => setF(p => ({...p,location:e.target.value}))}/></div>
          <div className="fr2">
            <div className="fi2"><label>Flat Size</label><input placeholder="e.g. 1200 sqft" value={form.size} onChange={e => setF(p => ({...p,size:e.target.value}))}/></div>
            <div className="fi2"><label>Rooms</label><input placeholder="e.g. 3BHK" value={form.rooms} onChange={e => setF(p => ({...p,rooms:e.target.value}))}/></div>
          </div>
          <div className="fi2"><label>Image URL</label><input placeholder="https://images.unsplash.com/..." value={form.img} onChange={e => setF(p => ({...p,img:e.target.value}))}/></div>
          <div className="fi2"><label>Status</label>
            <select value={form.status} onChange={e => setF(p => ({...p,status:e.target.value}))}>
              <option>Active</option><option>On Hold</option><option>Completed</option>
            </select>
          </div>
        </div>
        <div className="mo-btn">
          <button className="btn-p" onClick={save} disabled={saving}>{saving?<><i className="fas fa-spinner fa-spin"/>Saving…</>:<><i className="fas fa-save"/>Save Project</>}</button>
          <button className="btn-o" onClick={() => setM(null)}>Cancel</button>
        </div>
      </Modal>

      <Modal open={!!view} onClose={() => setV(null)} title="Project Details">
        {view && <>
          <img src={view.img} alt={view.name} style={{ width:"100%", height:190, objectFit:"cover", borderRadius:12, marginBottom:16 }}/>
          {[["Name",view.name],["Location",view.location],["Size",view.size],["Rooms",view.rooms],["Status",view.status],["MongoDB ID",view._id]].map(([l,v]) => (
            <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid var(--border)", fontSize:13 }}>
              <span style={{ color:"var(--muted)" }}>{l}</span>
              <strong style={{ fontFamily:l==="MongoDB ID"?"monospace":"inherit", fontSize:l==="MongoDB ID"?10:13, wordBreak:"break-all", maxWidth:"60%", textAlign:"right" }}>{v}</strong>
            </div>
          ))}
          <div className="mo-btn">
            <button className="btn-p" onClick={() => { openEdit(view); setV(null); }}><i className="fas fa-edit"/>Edit</button>
            <button className="btn-o" onClick={() => setV(null)}>Close</button>
          </div>
        </>}
      </Modal>
    </div>
  );
}

/* ─── FLOOR PLAN UPLOAD ─────────────────────────── */
function FloorPlanUpload({ toast }) {
  const [files, setFiles] = useState([]);
  const [loading, setL]   = useState(true);
  const [saving, setSv]   = useState(false);
  const [drag, setDrag]   = useState(false);
  const [modal, setM]     = useState(false);
  const [prev, setPrev]   = useState(null);
  const [form, setF]      = useState({ name:"", project:"", type:"PNG" });

  const load = useCallback(async () => {
    setL(true);
    try { const d = await api.getBuilderFloorplans(); setFiles(d.data); }
    catch {}
    setL(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const upload = async () => {
    if (!form.name.trim()) { toast("File name required!", "err"); return; }
    setSv(true);
    try {
      const d = await api.createBuilderFloorplan(form);
      setFiles(p => [d.data, ...p]);
      toast("Floor plan saved successfully!", "ok");
      setM(false);
      setF({ name:"", project:"", type:"PNG" });
    } catch(e) { toast(e.message, "err"); }
    setSv(false);
  };

  const del = async id => {
    try { await api.deleteBuilderFloorplan(id); setFiles(p => p.filter(f => f._id!==id)); toast("Floor plan deleted.", "warn"); }
    catch(e) { toast(e.message, "err"); }
  };

  if (loading) return <Spin/>;

  return (
    <div>
      <div className="pg-hd">
        <div><h1>Upload Floor Plans</h1></div>
        <div style={{ display:"flex", gap:10 }}>
          <button className="btn-refresh" onClick={load} title="Sync Plans"><i className="fas fa-sync-alt"/></button>
          <button className="btn-p" onClick={() => setM(true)}><i className="fas fa-plus"/>Upload New</button>
        </div>
      </div>
      <div className={`uz fup ${drag?"drag":""}`} style={{ animationDelay:"0.1s" }}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); setM(true); }}
        onClick={() => setM(true)}>
        <i className="fas fa-cloud-upload-alt"/>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:22 }}>Spatial Blueprint Upload</h3>
        <p style={{ maxWidth:400, margin:"0 auto" }}>Drag and drop your high-resolution floor plans here. Our AI will automatically analyze dimensions and suggest optimal layouts.</p>
        <button className="btn-p" style={{ marginTop:10 }} onClick={e => { e.stopPropagation(); setM(true); }}><i className="fas fa-folder-open"/>Select Plan File</button>
      </div>

      <div className="pg-hd" style={{ marginTop:40 }}>
        <div><h2>Vaulted Floor Plans</h2></div>
      </div>

      <div className="fgr">
        {files.length ? files.map((f,i) => (
          <div className="fcrd fup" key={f._id} style={{ animationDelay: `${(i+2)*0.1}s` }}>
            <div className="fcrd-i" onClick={() => setPrev(f)} style={{ cursor:"pointer" }}>
              <img src={f.img || "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=600"} alt={f.name}/>
              <div className="bst" style={{ background:"rgba(28,24,18,0.6)" }}>{f.type}</div>
            </div>
            <div className="fcrd-b">
              <h4>{f.name}</h4>
              <p><i className="fas fa-building" style={{ marginRight:5, opacity:0.5 }}/> {f.project}</p>
              <div className="bc-grid">
                <div className="bc-ti"><span>Scale</span><strong>1:50</strong></div>
                <div className="bc-ti"><span>Size</span><strong>{f.size || "1200 sqft"}</strong></div>
              </div>
              <div style={{ display:"flex", gap:10, marginTop:15 }}>
                <button className="btn-o sm" style={{ flex:1 }} onClick={() => setPrev(f)}><i className="fas fa-eye"/> View</button>
                <button className="ic-btn" style={{ width:36, height:36, borderRadius:10, color:"var(--danger)" }} onClick={() => del(f._id)}><i className="fas fa-trash"/></button>
              </div>
            </div>
          </div>
        )) : <div className="est" style={{ gridColumn:"1/-1" }}><i className="fas fa-folder-open"/><h3>No plans found in MongoDB</h3><p>Upload your first blueprint to get started.</p></div>}
      </div>

      <Modal open={modal} onClose={() => setM(false)} title="Upload Floor Plan">
        <div style={{ textAlign:"center", padding:"16px 0 22px" }}>
          <div style={{ width:64, height:64, background:"var(--acg)", borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto", fontSize:28, color:"var(--accent)" }}><i className="fas fa-file-image"/></div>
        </div>
        <div className="fg">
          <div className="fi2"><label>File Name *</label><input placeholder="e.g. GroundFloor_Layout" value={form.name} onChange={e => setF(p => ({...p,name:e.target.value}))}/></div>
          <div className="fi2"><label>Assign to Project</label><input placeholder="e.g. Skyline Residence" value={form.project} onChange={e => setF(p => ({...p,project:e.target.value}))}/></div>
          <div className="fi2"><label>File Type</label>
            <select value={form.type} onChange={e => setF(p => ({...p,type:e.target.value}))}>
              <option>PNG</option><option>JPG</option><option>PDF</option>
            </select>
          </div>
        </div>
        <div className="mo-btn">
          <button className="btn-p" onClick={upload} disabled={saving}>{saving?<><i className="fas fa-spinner fa-spin"/>Saving…</>:<><i className="fas fa-upload"/>Save Floor Plan</>}</button>
          <button className="btn-o" onClick={() => setM(false)}>Cancel</button>
        </div>
      </Modal>

      <Modal open={!!prev} onClose={() => setPrev(null)} title="Floor Plan Preview" width={580}>
        {prev && <>
          <img src={prev.img} alt={prev.name} style={{ width:"100%", height:260, objectFit:"cover", borderRadius:12, marginBottom:16 }}/>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            {[["File",prev.name],["Project",prev.project],["Size",prev.size],["Type",prev.type]].map(([l,v]) => (
              <div key={l} style={{ background:"var(--bg)", borderRadius:10, padding:"10px 14px" }}>
                <div style={{ fontSize:10, color:"var(--muted)", textTransform:"uppercase", letterSpacing:1, fontWeight:700, marginBottom:3 }}>{l}</div>
                <div style={{ fontSize:13, fontWeight:600 }}>{v}</div>
              </div>
            ))}
          </div>
          <div className="mo-btn">
            <button className="btn-p" onClick={() => { toast("Download started!","ok"); setPrev(null); }}><i className="fas fa-download"/>Download</button>
            <button className="btn-o" onClick={() => setPrev(null)}>Close</button>
          </div>
        </>}
      </Modal>
    </div>
  );
}

/* ─── FURNITURE & MATERIALS (static catalog) ────── */
const FUR = {
  Sofa: [{ name:"Classic Sofa",img:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&auto=format&fit=crop",price:"₹25,000" },{ name:"L-Shape Sofa",img:"https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=300&auto=format&fit=crop",price:"₹38,000" },{ name:"Recliner",img:"https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&auto=format&fit=crop",price:"₹18,000" },{ name:"Loveseat",img:"https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=300&auto=format&fit=crop",price:"₹16,000" }],
  Bed:  [{ name:"King Bed",img:"https://images.unsplash.com/photo-1540518614846-7eded433c457?w=300&auto=format&fit=crop",price:"₹45,000" },{ name:"Queen Bed",img:"https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=300&auto=format&fit=crop",price:"₹32,000" },{ name:"Bunk Bed",img:"https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&auto=format&fit=crop",price:"₹22,000" },{ name:"Day Bed",img:"https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300&auto=format&fit=crop",price:"₹19,000" }],
  Table:[{ name:"Dining Table",img:"https://images.unsplash.com/photo-1617806118233-18e1de247200?w=300&auto=format&fit=crop",price:"₹28,000" },{ name:"Coffee Table",img:"https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=300&auto=format&fit=crop",price:"₹12,000" },{ name:"Study Desk",img:"https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=300&auto=format&fit=crop",price:"₹14,000" },{ name:"Console Table",img:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&auto=format&fit=crop",price:"₹9,000" }],
  Chair:[{ name:"Arm Chair",img:"https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=300&auto=format&fit=crop",price:"₹11,000" },{ name:"Bar Stool",img:"https://images.unsplash.com/photo-1503602642458-232111445657?w=300&auto=format&fit=crop",price:"₹6,500" },{ name:"Rocking Chair",img:"https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=300&auto=format&fit=crop",price:"₹13,000" },{ name:"Accent Chair",img:"https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&auto=format&fit=crop",price:"₹9,500" }],
};
const MAT = {
  Wood:  [{ name:"Oak",desc:"Light warm tone",color:"#c8a882" },{ name:"Walnut",desc:"Rich dark grain",color:"#5c3d1e" },{ name:"Teak",desc:"Durable golden",color:"#9b6b3a" },{ name:"Pine",desc:"Soft natural",color:"#deb887" }],
  Marble:[{ name:"White Marble",desc:"Premium classic",color:"#f0ede8" },{ name:"Italian",desc:"Luxury finish",color:"#e8e0d8" },{ name:"Grey Veined",desc:"Modern look",color:"#b0a8a0" },{ name:"Black Marble",desc:"Bold statement",color:"#2c2c2c" }],
  Tiles: [{ name:"Ceramic",desc:"Standard finish",color:"#e8d5c0" },{ name:"Porcelain",desc:"Water resistant",color:"#d0c8c0" },{ name:"Mosaic",desc:"Decorative",color:"#8b7355" },{ name:"Terracotta",desc:"Rustic feel",color:"#c47450" }],
  Glass: [{ name:"Clear Glass",desc:"Modern open",color:"rgba(200,220,240,0.7)" },{ name:"Frosted",desc:"Privacy glass",color:"rgba(220,220,220,0.9)" },{ name:"Tinted",desc:"UV protect",color:"rgba(100,140,100,0.6)" },{ name:"Mirror",desc:"Space illusion",color:"#c8d0d8" }],
};
function FurnitureMaterials({ toast }) {
  const [fc, setFc] = useState("Sofa"); 
  const [mc, setMc] = useState("Wood");
  const [cart, setCart] = useState([]);
  
  const [furData, setFurData] = useState(FUR);
  const [matData, setMatData] = useState(MAT);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [fRes, mRes] = await Promise.all([api.getFurniture(), api.getMaterials()]);
        if (fRes.data) {
          const merged = { ...FUR };
          fRes.data.forEach(item => {
            if (!merged[item.category]) merged[item.category] = [];
            if (!merged[item.category].find(x => x._id === item._id || x.name === item.name)) {
              merged[item.category].push({ ...item, price: item.cost ? `₹${item.cost}` : item.price });
            }
          });
          setFurData(merged);
        }
        if (mRes.data) {
          const merged = { ...MAT };
          mRes.data.forEach(item => {
            const cat = item.type || "Other";
            if (!merged[cat]) merged[cat] = [];
            if (!merged[cat].find(x => x._id === item._id || x.name === item.name)) {
              merged[cat].push({ ...item, desc: item.description || item.desc });
            }
          });
          setMatData(merged);
        }
      } catch (err) { console.error("Failed to load db data", err); }
    };
    loadData();
  }, []);

  const add = item => { setCart(p => [...p, item]); toast(`"${item.name}" added!`,"ok"); };

  return (
    <div className="fup">
      <div className="pg-hd">
        <div><h1>Furniture and Materials</h1><div className="sub">Browse catalog and build your selection</div></div>
        {cart.length > 0 && <button className="btn-p" onClick={() => { toast(`${cart.length} items saved!`,"ok"); setCart([]); }}><i className="fas fa-check"/>Save ({cart.length})</button>}
      </div>

      <div className="lib-g">
        {/* FURNITURE LIBRARY */}
        <div className="lib-col fup" style={{ animationDelay: "0.1s" }}>
          <div className="lib-hd"><i className="fas fa-couch"/> Furniture Library</div>
          <div className="p-pills">
            {Object.keys(furData).map(c => (
              <button key={c} className={`p-pill ${fc === c ? 'active' : ''}`} onClick={() => setFc(c)}>{c}</button>
            ))}
          </div>
          <div className="f-grid">
            {(furData[fc] || []).map((item, i) => (
              <div key={i} className="f-card fup" style={{ animationDelay: `${0.2 + i * 0.05}s` }}>
                <div className="f-card-i"><img src={item.img} alt={item.name}/></div>
                <div className="f-card-b">
                  <strong>{item.name}</strong>
                  <span>{item.price}</span>
                  <div className="p-actions" style={{ marginTop: 12 }}>
                    <button className="btn-o sm" onClick={() => toast("Viewing Details", "ok")}>Details</button>
                    <button className="btn-p sm" onClick={() => add(item)}>Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MATERIAL LIBRARY */}
        <div className="lib-col fup" style={{ animationDelay: "0.3s" }}>
          <div className="lib-hd"><i className="fas fa-palette"/> Material Library</div>
          <div className="p-pills">
            {Object.keys(matData).map(c => (
              <button key={c} className={`p-pill ${mc === c ? 'active' : ''}`} onClick={() => setMc(c)}>{c}</button>
            ))}
          </div>
          <div className="m-list">
            {(matData[mc] || []).map((item, i) => (
              <div key={i} className="m-row fup" style={{ animationDelay: `${0.4 + i * 0.05}s` }} onClick={() => toast(`Selected ${item.name}`, "ok")}>
                <div className="m-swatch" style={{ background: item.color }}/>
                <div className="m-info">
                  <h4>{item.name}</h4>
                  <p>{item.desc}</p>
                </div>
                <i className="fas fa-chevron-right" style={{ marginLeft: "auto", opacity: 0.3, fontSize: 12 }}/>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── AI DESIGN ─────────────────────────────────── */
function AIDesign({ toast }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const aiServices = [
    { title: "AI Planner", icon: "📐", desc: "Generate efficient floor plans and spatial layouts.", route: "/ai-planner" },
    { title: "3D Model Generate", icon: "🧊", desc: "Convert 2D plans into photorealistic 3D environments.", route: "/ai-3d-model" },
    { title: "AI Texture", icon: "🎨", desc: "Apply smart textures and materials to your 3D models.", route: "/ai-texture" },
    { title: "AI Furniture", icon: "🛋️", desc: "Intelligent furniture placement and styling suggestions.", route: "/ai-furniture" },
  ];

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.customGet('/ai/history');
      if (res.success) setHistory(res.data || []);
    } catch (e) {
      console.error("Failed to load AI history:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="fup">
      <div className="pg-hd">
        <div>
          <h1>AI Design Studio</h1>
          <div className="sub">Intelligent spatial orchestration and history</div>
        </div>
        <button className="btn-refresh" onClick={fetchHistory} title="Refresh AI History"><i className="fas fa-sync-alt"/></button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20, marginTop: 10 }}>
        {aiServices.map((s, i) => (
          <div key={i} className="glass fup" style={{ animationDelay: `${i * 0.1}s`, padding: 25, textAlign: "center", cursor: "pointer", transition: "transform 0.3s ease", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 50, marginBottom: 15 }}>{s.icon}</div>
            <h3 style={{ fontSize: 20, marginBottom: 10 }}>{s.title}</h3>
            <p style={{ color: "var(--text-muted)", fontSize: 13, lineHeight: 1.5, marginBottom: 20 }}>{s.desc}</p>
            <button className="btn-p sm" style={{ width: "100%", marginTop: "auto" }} onClick={() => window.location.href = s.route}>
              Launch Service
            </button>
          </div>
        ))}
      </div>

      <div className="gcrd" style={{ marginTop: 30 }}>
        <div className="gh">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3>Recent AI History</h3>
              <p>Your previous generations and model versions</p>
            </div>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{history.length} operations found</span>
          </div>
        </div>
        
        {loading ? (
          <div style={{ padding: 40, textAlign: "center" }}><i className="fas fa-spinner fa-spin" style={{ fontSize: 24, color: "var(--accent)" }}/></div>
        ) : history.length ? (
          <div style={{ padding: "0 20px 20px" }}>
            <div className="m-list" style={{ gap: 10 }}>
              {history.map((h, i) => (
                <div key={h._id} className="m-row" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="m-swatch ic-bl" style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                    <i className={h.actionType === "AIPlanner" ? "fas fa-drafting-compass" : h.actionType === "3DModel" ? "fas fa-cube" : "fas fa-magic"}/>
                  </div>
                  <div className="m-info">
                    <h4>{h.actionType} Action</h4>
                    <p>{new Date(h.createdAt).toLocaleString()} • {h.userId === "guest" ? "Guest User" : "Builder Session"}</p>
                  </div>
                  <div style={{ marginLeft: "auto" }}>
                     <button className="btn-o sm" onClick={() => alert(JSON.stringify(h.parameters, null, 2))}>View Params</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: 40, textAlign: "center", border: "1px dashed var(--border)", borderRadius: 12, margin: "0 20px 20px" }}>
            <i className="fas fa-history" style={{ fontSize: 32, opacity: 0.2, marginBottom: 15 }}/>
            <p style={{ color: "var(--text-muted)" }}>No AI history found yet. Start generating to see your designs here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── BUDGET ESTIMATION ─────────────────────────── */
function BudgetEstimation({ toast }) {
  const [data, setData]  = useState([]);
  const [loading, setL]  = useState(true);
  const [detail, setDet] = useState(null);

  const load = useCallback(async () => {
    setL(true);
    try { const d = await api.getBuilderBudgets(); setData(d.data); }
    catch {}
    setL(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const tot = items => (items||[]).reduce((s,i) => s + (i.p || i.price || 0), 0);
  const fmt = n => "₹" + (n || 0).toLocaleString("en-IN");
  const bCls = { "Standard Interior":"b-s", "Premium Interior":"b-p", "Budget Interior":"b-g" };

  const exportCSV = p => {
    const items = p.items || [];
    const rows = [["Item","Price"],...items.map(i => [i.n || i.name, i.p || i.price]), ["TOTAL", tot(items)]];
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(rows.map(r=>r.join(",")).join("\n"));
    a.download = `budget_${p.name.replace(/\s+/g,"_")}.csv`;
    a.click();
    toast("Budget exported as CSV!","ok");
  };

  const del = async id => {
    if (!window.confirm("Delete this estimation from MongoDB?")) return;
    try {
      await api.deleteBudget(id);
      setData(p => p.filter(x => x._id !== id));
      toast("Estimation deleted.", "warn");
    } catch (e) { toast(e.message, "err"); }
  };

  if (loading) return <Spin/>;

  return (
    <div className="fup">
      <div className="pg-hd">
        <div><h1>Budget Estimation</h1><div className="sub">Intelligent cost orchestration from MongoDB ({data.length} budgets)</div></div>
        <div style={{ display:"flex", gap:10 }}>
          <button className="btn-refresh" onClick={load} title="Refresh Budgets"><i className="fas fa-sync-alt"/></button>
          <button className="btn-p"><i className="fas fa-plus"/>Create New Estimation</button>
        </div>
      </div>

      <div className="bg-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 20 }}>
        {data.length ? data.map((p,i) => (
          <div className="p-card fup" key={p._id} style={{ animationDelay: `${(i+1)*0.1}s` }}>
            <div className="p-card-i" style={{ height: 140 }}>
              <img src={p.img || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600"} alt={p.name}/>
              <div className={`bst ${bCls[p.status]||"completed"}`} style={{ top:15, right:15, color:"#fff" }}>{p.status}</div>
            </div>
            <div className="p-card-b" style={{ padding: 20 }}>
              <h3>{p.name}</h3>
              <div className="p-card-l"><i className="fas fa-map-marker-alt"/> {p.location}</div>
              
              <div className="p-info-list">
                {(p.items||[]).slice(0,3).map((it,idx) => (
                  <div className="p-info-item" key={idx}>
                    <span>{it.n || it.name}</span>
                    <strong>{fmt(it.p || it.price)}</strong>
                  </div>
                ))}
                {p.items?.length > 3 && <div style={{ fontSize:11, color:"var(--text-muted)", textAlign:"center", marginTop:8 }}>+ {p.items.length-3} more items</div>}
              </div>

              <div className="p-footer">
                <span className="p-footer-label">Estimated Total</span>
                <strong className="p-footer-val">{fmt(tot(p.items))}</strong>
              </div>

              <div className="p-actions">
                <button className="btn-o sm" onClick={() => setDet(p)}><i className="fas fa-eye"/> Details</button>
                <button className="btn-p sm" onClick={() => exportCSV(p)}><i className="fas fa-file-export"/> Export</button>
                <button className="ic-btn" style={{ width:32, height:32, borderRadius:8, color:"var(--danger)", border:"1px solid #ff4d4d22" }} onClick={() => del(p._id)} title="Delete Estimation">
                  <i className="fas fa-trash-alt"/>
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="est" style={{ gridColumn:"1/-1" }}>
            <i className="fas fa-calculator"/>
            <h3>No Budgets Found</h3>
            <p>Populate your first interior estimation to see it here.</p>
          </div>
        )}
      </div>
      <Modal open={!!detail} onClose={() => setDet(null)} title="Budget Details" width={520}>
        {detail && <>
          <img src={detail.img} alt={detail.name} style={{ width:"100%", height:170, objectFit:"cover", borderRadius:12, marginBottom:16 }}/>
          <h3 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:20, marginBottom:4 }}>{detail.name}</h3>
          <p style={{ color:"var(--muted)", fontSize:12.5, marginBottom:16 }}><i className="fas fa-map-marker-alt" style={{ marginRight:5 }}/>{detail.location}</p>
          {(detail.items||[]).map((it,i) => (
            <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"9px 0", borderBottom:"1px solid var(--border)", fontSize:13 }}>
              <span>{it.n || it.name}</span><strong style={{ color:"var(--accent)" }}>{fmt(it.p || it.price)}</strong>
            </div>
          ))}
          <div className="tb" style={{ marginTop:14 }}><span className="tl">Total Budget</span><span className="ta">{fmt(tot(detail.items))}</span></div>
          <div className="mo-btn">
            <button className="btn-p" onClick={() => { exportCSV(detail); setDet(null); }}><i className="fas fa-download"/>Export CSV</button>
            <button className="btn-o" onClick={() => setDet(null)}>Close</button>
          </div>
        </>}
      </Modal>
    </div>
  );
}

/* ─── USER DESIGNS ─────────────────────────────── */
function UserDesigns({ toast }) {
  const [designs, setD] = useState([]);
  const [loading, setL]  = useState(true);
  const [q, setQ]        = useState("");
  const [viewD, setV]    = useState(null);
  const [filter, setFilter] = useState("All");

  const categories = ["All", "1BHK", "2BHK", "3BHK", "4BHK", "5BHK"];

  const load = useCallback(async () => {
    setL(true);
    try { const d = await api.getBuilderDesigns(); setD(d.data); }
    catch {}
    setL(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const del = async id => {
    if (!window.confirm("Delete this design from MongoDB?")) return;
    try { await api.deleteBuilderDesign(id); setD(p => p.filter(d => d._id!==id)); toast("Removed from MongoDB.","warn"); }
    catch(e) { toast(e.message,"err"); }
  };
  const approve = async d => {
    try {
      const res = await api.updateBuilderDesign(d._id, { status:"Approved" });
      setD(p => p.map(x => x._id===d._id ? res.data : x));
      toast("Approved and saved to MongoDB!","ok"); setV(null);
    } catch(e) { toast(e.message,"err"); }
  };

  const filtered = designs.filter(d => {
    const matchesSearch = (d.title||"").toLowerCase().includes(q.toLowerCase()) || (d.clientName||"").toLowerCase().includes(q.toLowerCase()) || (d.userId||"").toLowerCase().includes(q.toLowerCase());
    const matchesCategory = filter === "All" || (d.style?.toLowerCase() === filter.toLowerCase()) || (d.title?.toLowerCase().includes(filter.toLowerCase()));
    return matchesSearch && matchesCategory;
  });

  if (loading) return <Spin/>;

  return (
    <div className="fup">
      <div className="pg-hd">
        <div><h1>User Designs</h1><div className="sub">Curation portal for user-submitted designs — {designs.length} designs in DB</div></div>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <span style={{ fontSize:13, color:"var(--muted)" }}>{filtered.length} matching</span>
          <button className="btn-refresh" onClick={load} title="Refresh Gallery"><i className="fas fa-sync-alt"/></button>
        </div>
      </div>

      <div className="projects-filters" style={{ marginBottom: 25, justifyContent: "flex-start" }}>
        {categories.map(cat => (
          <button 
            key={cat} 
            className={`filter-btn ${filter === cat ? "active" : ""}`}
            onClick={() => setFilter(cat)}
            style={{ padding: "8px 22px", borderRadius: 30, fontSize: 13 }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="sb2 fup" style={{ animationDelay:"0.1s", marginBottom: 30 }}>
        <i className="fas fa-search" style={{ color: "var(--muted)", marginRight: 10 }}/>
        <input placeholder="Search by design or user…" value={q} onChange={e => setQ(e.target.value)}/>
      </div>

      {filtered.length ? (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:25 }}>
          {filtered.map((d,i) => (
            <div className="project-card-template fup" key={d._id} style={{ animationDelay: `${(i+2)*0.05}s` }}>
              <div className="project-image-box" style={{ height: 180 }} onClick={() => setV(d)}>
                <img src={d.img || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600"} alt={d.title}/>
                <div className="project-progress-overlay">
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${d.progress || 10}%` }}></div>
                  </div>
                  <span>{d.progress || 10}% Complete</span>
                </div>
                <div className={`bst ${d.tag?.toLowerCase() === "approved" ? "active" : "completed"}`} style={{ top:15, right:15, color:"#fff" }}>{d.tag || "Pending"}</div>
              </div>
              
              <div className="project-content-box" style={{ padding: 20 }}>
                <div className="project-meta-top">
                  <span className="project-tag-status">{d.style || "Modern"}</span>
                  <span className="project-rooms">{d.rooms || 1} Rooms</span>
                </div>
                <h3 style={{ fontSize: 18, marginBottom: 8 }}>{d.title}</h3>
                <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:12, color:"var(--muted)", marginBottom: 12 }}>
                  <i className="fas fa-user-circle" style={{ fontSize:14 }}/> By {d.clientName || d.userId || "Anonymous User"}
                </div>
                <p style={{ fontSize: 13, minHeight: 40, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxDirection: "vertical" }}>
                  {d.description || "Project submitted from the architectural editor for review."}
                </p>
              </div>

              <div className="project-footer" style={{ padding: "0 20px 20px" }}>
                <div className="project-actions" style={{ gap: 10 }}>
                  <button className="continue-btn" style={{ flex: 1 }} onClick={() => approve(d)}>
                    {d.tag === "Approved" ? "APPROVED" : "APPROVE DESIGN"}
                  </button>
                  <button 
                    className="delete-btn" 
                    style={{ width: "auto", padding: "0 15px", background: "none", border: "1px solid #ff4d4d", color: "#ff4d4d" }} 
                    onClick={() => del(d._id)}
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="est glass" style={{ padding: 80 }}>
          <i className="fas fa-palette" style={{ fontSize: 40, marginBottom: 15, opacity: 0.3 }}/>
          <h3>No designs found</h3>
          <p>Try a different category or search term.</p>
        </div>
      )}

      <Modal open={!!viewD} onClose={() => setV(null)} title="Design Details" width={560}>
        {viewD && (
          <>
            <img src={viewD.img || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600"} alt={viewD.name} style={{ width:"100%", height:240, objectFit:"cover", borderRadius:12, marginBottom:16 }}/>
            <h3 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:24, marginBottom:6 }}>{viewD.name}</h3>
            
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
              {[["Designer",viewD.user],["Project",viewD.project],["Rooms",viewD.rooms || 3],["Theme",viewD.theme || "Modern"],["Status",viewD.status],["ID",viewD._id]].map(([l,v]) => (
                <div key={l} style={{ background:"rgba(0,0,0,0.03)", borderRadius:10, padding:"12px 15px" }}>
                  <div style={{ fontSize:10, color:"var(--muted)", textTransform:"uppercase", letterSpacing:1, fontWeight:700, marginBottom:4 }}>{l}</div>
                  <div style={{ fontSize:l==="ID"?10:14, fontWeight:600, fontFamily:l==="ID"?"monospace":"inherit" }}>{v}</div>
                </div>
              ))}
            </div>
            
            <div className="tb" style={{ marginBottom: 20 }}>
               <span className="tl">Design Progress</span>
               <span className="ta">{viewD.progress || 10}%</span>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-p" style={{ flex: 2 }} onClick={() => approve(viewD)}>
                <i className="fas fa-check" style={{ marginRight: 8 }}/> Approve Design
              </button>
              <button className="btn-d" style={{ flex: 1, background: "#ff4d4d" }} onClick={() => { del(viewD._id); setV(null); }}>
                <i className="fas fa-trash" style={{ marginRight: 8 }}/> Delete
              </button>
              <button className="btn-o" style={{ flex: 1 }} onClick={() => setV(null)}>Close</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

/* ─── PROFILE SETTINGS ──────────────────────────── */
function ProfileSettings({ toast }) {
  const [info, setInfo] = useState({ name: "", email: "", phone: "", website: "", city: "", gst: "" });
  const [stats, setStats] = useState({ projects: 0, designs: 0, materials: 0, furniture: 0 });
  const [loading, setL] = useState(true);
  const [saving, setSv] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [cImg, setCImg] = useState("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop");
  const [aImg, setAImg] = useState("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&facepad=3");
  const [pwd, setPwd] = useState({ old: "", new1: "", new2: "" });
  const cRef = useRef(); const aRef = useRef();

  const load = useCallback(async () => {
    setL(true);
    try {
      const [pRes, oRes] = await Promise.all([
        api.getBuilderProfile(),
        api.getOverview()
      ]);
      const p = pRes.data;
      setInfo({ 
        name: p.name || "", 
        email: p.email || "", 
        phone: p.phone || "", 
        website: p.website || "", 
        city: p.city || "", 
        gst: p.gst || "" 
      });
      if (p.coverImg) setCImg(p.coverImg);
      if (p.avaImg) setAImg(p.avaImg);
      
      if (oRes.data) {
        setStats({
          projects: oRes.data.totalProjects || 0,
          designs: oRes.data.totalDesigns || 0,
          materials: oRes.data.totalMaterials || 0,
          furniture: oRes.data.totalFurniture || 0
        });
      }
    } catch {}
    setL(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSv(true);
    try {
      await api.updateBuilderProfile({ ...info, coverImg: cImg, avaImg: aImg });
      setSaved(true); toast("Profile saved successfully!", "ok");
      setEditMode(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { toast(e.message, "err"); }
    setSv(false);
  };

  const handleImg = (e, type) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      const url = ev.target.result;
      if (type === "cover") setCImg(url); else setAImg(url);
      try { 
        await api.updateBuilderProfile(type === "cover" ? { coverImg: url } : { avaImg: url }); 
        toast(`${type === "cover" ? "Cover" : "Avatar"} updated!`, "ok"); 
      } catch {}
    };
    reader.readAsDataURL(file);
  };

  if (loading) return <Spin text="Syncing profile…"/>;

  return (
    <div className="fup">
      {/* Premium Profile Header */}
      <div className="profile-header-premium">
        <div className="pcw">
          <img src={cImg} alt="cover"/>
          <div className="pcov"/>
          <button className="pce" onClick={() => cRef.current.click()}><i className="fas fa-camera" style={{ marginRight:8 }}/> Change Cover</button>
          <input ref={cRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleImg(e, "cover")}/>
        </div>
        <div className="pol">
          <div className="pav">
            <img src={aImg} alt="avatar"/>
            <div className="pae" onClick={() => aRef.current.click()}><i className="fas fa-camera"/></div>
            <input ref={aRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleImg(e, "ava")}/>
          </div>
          <div className="pn">
            <h1>{info.name || "Builder Name"}</h1>
            <div className="pbr">
              <span className="pb gold">Verified Builder</span>
              <span className="pb gr">● Active</span>
            </div>
          </div>
          <div className="phb">
            {!editMode ? (
              <button className="btn-p" onClick={() => setEditMode(true)}><i className="fas fa-edit" style={{ marginRight:8 }}/> Edit Profile</button>
            ) : (
              <>
                <button className="btn-o" onClick={() => setEditMode(false)}>Cancel</button>
                <button className="btn-p" onClick={save} disabled={saving}>
                  {saving ? <><i className="fas fa-spinner fa-spin"/>Saving…</> : saved ? <><i className="fas fa-check"/>Saved!</> : <><i className="fas fa-save"/>Save Changes</>}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="pgr">
        {/* Left Column: General Info & Security */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="gcrd">
            <div className="gh">
              <h3>General Information</h3>
              <p>Your business identity and contact details</p>
            </div>
            <div className="fi2">
              <label><i className="fas fa-user" style={{ marginRight:8 }}/> Company Name</label>
              <input value={info.name} disabled={!editMode} onChange={e => setInfo(p => ({ ...p, name: e.target.value }))}/>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="fi2">
                 <label><i className="fas fa-envelope" style={{ marginRight:8 }}/> Email Address</label>
                <input value={info.email} disabled={!editMode} onChange={e => setInfo(p => ({ ...p, email: e.target.value }))}/>
              </div>
              <div className="fi2">
                 <label><i className="fas fa-phone" style={{ marginRight:8 }}/> Phone Number</label>
                <input value={info.phone} disabled={!editMode} onChange={e => setInfo(p => ({ ...p, phone: e.target.value }))}/>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="fi2">
                 <label><i className="fas fa-globe" style={{ marginRight:8 }}/> Website</label>
                <input value={info.website} disabled={!editMode} onChange={e => setInfo(p => ({ ...p, website: e.target.value }))}/>
              </div>
              <div className="fi2">
                 <label><i className="fas fa-map-marker-alt" style={{ marginRight:8 }}/> Primary City</label>
                <input value={info.city} disabled={!editMode} onChange={e => setInfo(p => ({ ...p, city: e.target.value }))}/>
              </div>
            </div>
            <div className="fi2">
               <label><i className="fas fa-hashtag" style={{ marginRight:8 }}/> GST Number</label>
              <input value={info.gst} disabled={!editMode} onChange={e => setInfo(p => ({ ...p, gst: e.target.value }))}/>
            </div>
            {editMode && (
              <button className="btn-p" style={{ width: "100%", height: 48, marginTop: 8 }} onClick={save} disabled={saving}>
                {saving ? "Saving Changes…" : "Update Profile"}
              </button>
            )}
          </div>

          <div className="gcrd">
            <div className="gh">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fas fa-shield-alt" style={{ color: "var(--accent)", marginRight: 8 }}/>
                <h3 style={{ margin: 0 }}>Safety & Security</h3>
              </div>
            </div>
            <div className="sop">
              <div><h4>Password</h4><p>Last updated 2 days ago</p></div>
              <button className="btn-o sm" onClick={() => toast("Password reset sent!", "info")}>Update</button>
            </div>
            <div className="sop">
              <div><h4>Two-Factor Auth</h4><p>Currently disabled</p></div>
              <button className="btn-p sm" onClick={() => toast("2FA setup started!", "ok")}>Enable</button>
            </div>
          </div>
        </div>

        {/* Right Column: Billing & Stats */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="gcrd">
            <div className="gh">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fas fa-credit-card" style={{ color: "var(--accent)", marginRight: 8 }}/>
                <h3 style={{ margin: 0 }}>Plan & Billing</h3>
              </div>
            </div>
            <div className="plc">
              <div className="pln">Enterprise Builder Plan</div>
              <div className="plp">₹14,999<span style={{ fontSize: 14, fontWeight: 400 }}>/mo</span></div>
              <div className="plr">Next invoice: 18 April 2026</div>
            </div>
            <button className="btn-o" style={{ width: "100%" }} onClick={() => toast("Invoices downloaded!", "info")}><i className="fas fa-download" style={{ marginRight: 8 }}/>Download Latest Invoice</button>
          </div>

          <div className="gcrd">
            <div className="gh">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fas fa-info-circle" style={{ color: "var(--accent)", marginRight: 8 }}/>
                <h3 style={{ margin: 0 }}>Account Statistics</h3>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { label: "Projects", val: stats.projects, icon: "fa-project-diagram", color: "#4c6ef5" },
                { label: "Designs", val: stats.designs, icon: "fa-paint-brush", color: "#fd79a8" },
                { label: "Materials", val: stats.materials, icon: "fa-layer-group", color: "#40c057" },
                { label: "Furniture", val: stats.furniture, icon: "fa-couch", color: "var(--accent)" },
              ].map(s => (
                <div key={s.label} style={{ padding: 16, background: "var(--bg-tertiary)", borderRadius: 16, border: "1px solid var(--border-light)", textAlign: "center" }}>
                  <i className={`fas ${s.icon}`} style={{ color: s.color, fontSize: 20, marginBottom: 8, display: "block" }}/>
                  <div style={{ fontSize: 24, fontWeight: 800 }}>{s.val}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="gcrd">
             <div className="gh">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="fas fa-map-marker-alt" style={{ color: "var(--accent)", marginRight: 8 }}/>
                <h3 style={{ margin:0 }}>Headquarters</h3>
              </div>
            </div>
            <div className="a-p">
              <strong>{info.name || "Company"} Office</strong>
              123 Builder Avenue, Block 4<br/>
              {info.city || "Ahmedabad"}, Gujarat, India
            </div>
            <button className="btn-o sm" style={{ width:"100%", marginTop:12 }} onClick={() => toast("Editing address…","ok")}>Change Address</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── ALL PAGES DATA ────────────────────────────── */
const AP_TABS = [
  { key: "projects",  label: "Projects",        icon: "fa-city" },
  { key: "templates", label: "Templates",       icon: "fa-layer-group" },
  { key: "pricing",   label: "Pricing Plans",   icon: "fa-tags" },
  { key: "community", label: "Community Posts",  icon: "fa-users" },
  { key: "offers",    label: "Offers",          icon: "fa-gift" },
  { key: "feedback",  label: "Feedback",        icon: "fa-comments" },
];

function AllPagesData({ toast }) {
  const [tab, setTab]       = useState("projects");
  const [data, setData]     = useState([]);
  const [loading, setL]     = useState(true);
  const [err, setErr]       = useState(null);
  const [q, setQ]           = useState("");

  const fetchTab = useCallback(async (t) => {
    setL(true); setErr(null); setData([]);
    try {
      let res;
      switch (t) {
        case "projects":  res = await api.getMainHomeProjects({}); break;
        case "templates": res = await api.getMainHomeTemplates({}); break;
        case "pricing":   res = await api.getMainHomePricing(); break;
        case "community": res = await api.getMainHomeCommunity({}); break;
        case "offers":    res = await api.getMainHomeOffers(); break;
        case "feedback":  res = await api.getFeedback(); break;
        default: res = { data: [] };
      }
      setData(res.data || []);
    } catch (e) { setErr(e.message); }
    setL(false);
  }, []);

  useEffect(() => { fetchTab(tab); }, [tab, fetchTab]);

  const switchTab = (t) => { setTab(t); setQ(""); };

  /* ── filter helper ── */
  const filtered = data.filter(item => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return JSON.stringify(item).toLowerCase().includes(s);
  });

  /* ── render helpers per tab ── */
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
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 10 }}>
              <i className="fas fa-building" style={{ marginRight: 6 }} />{p.builderCompany} · {p.builderExperience} exp · ⭐ {p.builderRating}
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
            {t.featured && <span style={{ display: "inline-block", marginTop: 8, fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: "var(--warning-bg)", color: "var(--warning)" }}>⭐ Featured</span>}
          </div>
        </div>
      ))}
    </div>
  );

  const renderPricing = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
      {filtered.map((p, i) => (
        <div className="glass fup" key={p._id || i} style={{ animationDelay: `${i * 0.06}s`, border: p.popular || p.isPopular ? "2px solid var(--accent)" : undefined }}>
          {(p.popular || p.isPopular) && <div style={{ background: "var(--accent)", color: "#fff", textAlign: "center", padding: "4px 0", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, borderRadius: "16px 16px 0 0", margin: "-28px -28px 16px" }}>Most Popular</div>}
          <h3 style={{ fontFamily: "'Playfair Display',serif", marginBottom: 4 }}>{p.name}</h3>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 36, fontWeight: 800, color: "var(--accent)", marginBottom: 4 }}>${p.price}<span style={{ fontSize: 14, fontWeight: 400, color: "var(--text-muted)" }}>{p.period}</span></div>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>{p.description}</p>
          <ul style={{ listStyle: "none", padding: 0, fontSize: 13 }}>
            {(p.features || []).map((f, fi) => <li key={fi} style={{ padding: "6px 0", borderBottom: "1px solid var(--border-light)", display: "flex", alignItems: "center", gap: 8 }}><i className="fas fa-check" style={{ color: "var(--accent)", fontSize: 11 }} />{f}</li>)}
          </ul>
          <button className="btn-o" style={{ width: "100%", marginTop: 16, justifyContent: "center" }}>{p.buttonText || "Get Started"}</button>
        </div>
      ))}
    </div>
  );

  const renderCommunity = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {filtered.map((c, i) => (
        <div className="glass fup" key={c._id || i} style={{ animationDelay: `${i * 0.06}s` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 }}>{c.authorAvatar || c.author?.[0] || "?"}</div>
            <div>
              <strong style={{ fontSize: 15 }}>{c.title}</strong>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>by {c.author} · {c.category} · <i className="fas fa-heart" style={{ color: "#e74c3c", marginRight: 3 }} />{c.likes || 0} likes · <i className="fas fa-comment" style={{ marginRight: 3 }} />{(c.comments || []).length} comments</div>
            </div>
            {c.featured && <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: "var(--info-bg)", color: "var(--info)" }}>Featured</span>}
          </div>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{c.content}</p>
          {c.images?.length > 0 && <img src={c.images[0]} alt="" style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 12, marginTop: 12 }} />}
          {(c.comments || []).length > 0 && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border-light)" }}>
              {c.comments.slice(0, 3).map((cm, ci) => (
                <div key={ci} style={{ fontSize: 13, padding: "6px 0", color: "var(--text-muted)" }}><strong style={{ color: "var(--text-primary)" }}>{cm.author}:</strong> {cm.content}</div>
              ))}
            </div>
          )}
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
                <span style={{ fontSize: 11, color: o.isActive ? "var(--success)" : "var(--danger)", fontWeight: 700 }}>{o.isActive ? "● Active" : "○ Inactive"}</span>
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
      case "projects":  return renderProjects();
      case "templates": return renderTemplates();
      case "pricing":   return renderPricing();
      case "community": return renderCommunity();
      case "offers":    return renderOffers();
      case "feedback":  return renderFeedback();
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

      {/* Tab Pills */}
      <div className="p-pills" style={{ marginBottom: 24 }}>
        {AP_TABS.map(t => (
          <button key={t.key} className={`p-pill ${tab === t.key ? "active" : ""}`} onClick={() => switchTab(t.key)}>
            <i className={`fas ${t.icon}`} style={{ marginRight: 6 }} />{t.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="sb2 fup" style={{ animationDelay: "0.1s", marginBottom: 24 }}>
        <i className="fas fa-search" style={{ color: "var(--text-muted)", marginRight: 10 }} />
        <input placeholder={`Search ${AP_TABS.find(t => t.key === tab)?.label}…`} value={q} onChange={e => setQ(e.target.value)} />
        {q && <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setQ("")}><i className="fas fa-times" /></button>}
      </div>

      {renderContent()}
    </div>
  );
}

/* ─── NAV ────────────────────────────────────────── */
const NAV = [
  { key: "dashboard",  icon: "fas fa-tachometer-alt", label: "Dashboard" },
  { key: "projects",   icon: "fas fa-building",       label: "Manage Projects" },
  { key: "furniture",  icon: "fas fa-couch",        label: "Furniture & Materials" },
  { key: "ai",         icon: "fas fa-magic",        label: "AI Design" },
  { key: "userdesigns",icon: "fas fa-palette",         label: "User Designs" },
  { key: "budget",     icon: "fas fa-calculator",      label: "Budget Estimation" },
  { key: "allpages",   icon: "fas fa-database",        label: "All Pages Data" },
  { key: "profile",    icon: "fas fa-cog",        label: "Profile Settings" },
];

/* ─── ROOT ───────────────────────────────────────── */
export default function BuildVisionDashboard() {
  const [active, setActive]           = useState("dashboard");
  const [showNotif, setShowNotif]     = useState(false);
  const [showSett, setShowSett]       = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [prof, setProf]               = useState({ name: "Admin", avaImg: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&facepad=3" });
  const toastError = (msg) => toast.error(msg);
  const toastSuccess = (msg) => toast.success(msg);
  const toastWarn = (msg) => toast.warn(msg);
  const toastInfo = (msg) => toast.info(msg);

  // Helper overrides for backwards compatibility in this file
  const customToast = (msg, type) => {
    if (type === "err") toast.error(msg);
    else if (type === "ok") toast.success(msg);
    else if (type === "warn") toast.warn(msg);
    else if (type === "info") toast.info(msg);
    else toast(msg);
  };



  useEffect(() => {
    if (!document.getElementById("bv-css")) {
      const el = document.createElement("style"); el.id = "bv-css"; el.textContent = STYLES; document.head.appendChild(el);
    }
    if (!document.querySelector('link[href*="font-awesome"]')) {
      const fa = document.createElement("link"); fa.rel = "stylesheet"; fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"; document.head.appendChild(fa);
    }
    api.getBuilderProfile().then(d => {
      if (d.data) setProf({ name:d.data.name||"Builder", avaImg:d.data.avaImg||prof.avaImg });
    }).catch(()=>{});

    const handler = (e) => {
      if (!e.target.closest('.icon-btn-wrapper') && !e.target.closest('.dropdown')) {
        setShowNotif(false);
        setShowSett(false);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const hour = new Date().getHours();
  const greeting = hour<12?"Good Morning":hour<18?"Good Afternoon":"Good Evening";
  const closeAll = () => { setShowNotif(false); setShowSett(false); };

  const render = () => {
    const p = { onNav:setActive, toast: customToast };
    switch(active) {
      case "dashboard":   return <Overview {...p}/>;
      case "projects":    return <ProjectManagement {...p}/>;
      case "furniture":   return <FurnitureMaterials {...p}/>;
      case "ai":          return <AIDesign {...p}/>;
      case "budget":      return <BudgetEstimation {...p}/>;
      case "userdesigns": return <UserDesigns {...p}/>;
      case "profile":     return <ProfileSettings {...p}/>;
      case "allpages":    return <AllPagesData {...p}/>;
      default:            return <Overview {...p}/>;
    }
  };

  return (
    <div className="bv" onClick={e => { if (!e.target.closest(".dropdown") && !e.target.closest(".icon-btn-wrapper")) closeAll(); }}>
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-logo">
          <img src={logoImg} className="logo-img" alt="logo" />
          <span className="sb-logo-text">BuildVision</span>
        </div>
        <nav className="sb-nav">
          <ul style={{ listStyle: "none", padding: 0 }}>
            {NAV.map(n => (
              <li key={n.key} className={active === n.key ? "active" : ""} onClick={() => { setActive(n.key); if (window.innerWidth < 1024) setSidebarOpen(false); }}>
                <i className={n.icon} />
                {n.label}
              </li>
            ))}
          </ul>
        </nav>
        <div className="bottom-menu">
          <li className="drop-link danger" onClick={() => { if (window.confirm("Are you sure you want to logout?")) handleLogout(); }}>
            <i className="fas fa-sign-out-alt"/> Logout
          </li>
        </div>
      </aside>

      <div className="bv-main">
        <div className="topbar">
          <div className="search-container">
             <i className="fas fa-search" style={{ color: "var(--text-muted)", marginRight: 10 }}/>
             <input type="text" placeholder="Search project database..." />
          </div>



          <div className="top-actions">
            <div className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className={`fas ${sidebarOpen ? 'fa-times' : 'fa-bars'}`} style={{ fontSize: 20 }}/>
            </div>

            <div className="header-icons">
              <div className="icon-btn-wrapper">
                <div className={`icon-btn ${showNotif ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); setShowNotif(!showNotif); setShowSett(false); }}>
                  <i className="fas fa-bell" />
                  <span className="badge">3</span>
                </div>
                {showNotif && (
                  <div className="dropdown">
                    <div className="dropdown-header"><strong>Notifications</strong><span>Mark all read</span></div>
                    {[{ t:"New User Design",p:"Alice Smith shared a design." },{ t:"Budget Updated",p:"Green Valley revised to ₹2.2L." },{ t:"Floor Plan Uploaded",p:"New layout added to Mountain Retreat." }].map((n,i) => (
                      <div className="drop-item" key={i} onClick={closeAll}>
                        <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--accent)', marginTop:5 }} />
                        <div><strong>{n.t}</strong><p style={{fontSize:11, color:'var(--text-muted)'}}>{n.p}</p></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="icon-btn-wrapper">
                <div className={`icon-btn ${showSett ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); setShowSett(!showSett); setShowNotif(false); }}>
                  <i className="fas fa-cog" />
                </div>
                {showSett && (
                  <div className="dropdown" style={{ width: 200 }}>
                    <div className="dropdown-header"><strong>Settings</strong></div>
                    <div className="drop-link" onClick={() => { setActive("profile"); closeAll(); }}><i className="fas fa-user-circle"/>Profile Settings</div>
                    <div className="drop-link" onClick={() => { alert("Security settings coming soon!"); closeAll(); }}><i className="fas fa-shield-alt"/>Security</div>
                    <div className="drop-link danger" onClick={handleLogout}><i className="fas fa-sign-out-alt"/>Logout</div>
                  </div>
                )}
              </div>
            </div>

            <div className="admin-profile" onClick={() => setActive("profile")}>
              <div className="admin-profile-icon">{prof.name?.charAt(0).toUpperCase() || "B"}</div>
              <span>{prof.name?.split(" ")[0] || "Builder"}</span>
            </div>
          </div>
        </div>
        <div className="bv-cnt">{render()}</div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}
