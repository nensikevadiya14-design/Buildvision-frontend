import React, { useState, useEffect, useRef } from "react";
import { User, Camera, MapPin, Mail, Phone, ShieldCheck, CreditCard, Edit2, Check } from "lucide-react";
import api from "../../services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import premiumCover from "../../assets/premium_cover.png";

function ProfileSettings({ adminAvatar }) {
  const [info, setInfo] = useState({ name:"", email:"", phone:"" });
  const [stats, setStats] = useState({ totalProjects: 0, totalDesigns: 0, totalMaterials: 0, totalFurniture: 0 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState(null);
  const [coverSrc, setCoverSrc] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const avatarRef = useRef();
  const coverRef = useRef();

  const showToast = (msg, type = "success") => {
    if (type === "success") toast.success(msg);
    else if (type === "error") toast.error(msg);
    else if (type === "info") toast.info(msg);
    else toast(msg);
  };

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const [profileRes, overviewRes] = await Promise.all([
        api.getProfile(),
        api.getOverview()
      ]);

      if (profileRes.success) {
        setInfo({ 
          name: profileRes.data.name || '', 
          email: profileRes.data.email || '', 
          phone: profileRes.data.phone || '' 
        });
        setOffline(false);
      } else setOffline(true);

      if (overviewRes.success) {
        setStats({
          totalProjects: overviewRes.data.totalProjects || 0,
          totalDesigns: overviewRes.data.totalDesigns || 0, // Mocked or logic-based if needed
          totalMaterials: overviewRes.data.totalMaterials || 0,
          totalFurniture: overviewRes.data.totalFurniture || 0
        });
      }
    } catch { 
      setOffline(true); 
    }
    setLoading(false);
  };

  const handleChange = (e) => { setInfo(p => ({...p,[e.target.name]:e.target.value})); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (!offline) {
        const res = await api.updateProfile(info);
        if (!res.success) { showToast("Save failed: " + res.message, "error"); setSaving(false); return; }
      }
      setSaved(true);
      showToast("Profile saved successfully ✅");
      setEditMode(false);
      setTimeout(() => setSaved(false), 3000);
    } catch { showToast("Network error", "error"); }
    setSaving(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setAvatarSrc(ev.target.result); showToast("Profile photo updated ✅"); };
    reader.readAsDataURL(file);
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setCoverSrc(ev.target.result); showToast("Cover photo updated ✅"); };
    reader.readAsDataURL(file);
  };

  if (loading) return (
    <div style={{padding:'80px',textAlign:'center',color:'var(--text-muted)'}}>
      <i className="fas fa-spinner fa-spin" style={{fontSize:'32px',marginBottom:'16px',display:'block',color:'var(--accent)'}}></i>
      Profile is loading...
    </div>
  );

  const currentAvatar = avatarSrc || adminAvatar || 'https://i.pravatar.cc/150';
  const currentCover = coverSrc || premiumCover;

  return (
    <div className="profile-wrapper">
      {offline && <div style={{background:'#fff3cd',border:'1px solid #ffc107',borderRadius:'12px',padding:'10px 16px',marginBottom:'16px',color:'#856404',fontSize:'13px'}}><i className="fas fa-wifi"></i> <strong>Offline mode</strong> — changes will be local.</div>}

      {/* Profile Header */}
      <div className="profile-header-premium">
        <div className="profile-cover" style={{position:'relative'}}>
          <img src={currentCover} alt="cover" className="cover-img" style={{width:'100%',height:'220px',objectFit:'cover',borderRadius:'20px 20px 0 0'}} />
          <button
            className="btn-cover-premium"
            onClick={() => coverRef.current.click()}
            style={{position:'absolute',top:'14px',right:'14px'}}
          >
            <Camera size={15}/> Change Cover
          </button>
          <input ref={coverRef} type="file" accept="image/*" onChange={handleCoverChange} style={{display:'none'}} />
        </div>

        <div className="profile-info-overlap" style={{padding:'0 28px 20px',marginTop:'-50px',display:'flex',alignItems:'flex-end',gap:'20px',flexWrap:'wrap'}}>
          {/* Avatar */}
          <div className="avatar-upload-wrapper">
            <img src={currentAvatar} alt="avatar" className="profile-avatar-large" />
            <button className="avatar-upload-btn" onClick={() => avatarRef.current.click()} title="Change photo">
              <Camera size={14}/>
            </button>
            <input ref={avatarRef} type="file" accept="image/*" onChange={handleAvatarChange} style={{display:'none'}} />
          </div>

          <div style={{flex:1,paddingBottom:'8px'}}>
            <h1 style={{margin:'0 0 6px',fontSize:'26px',fontWeight:800}}>{info.name || 'Admin'}</h1>
            <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
              <span style={{background:'var(--accent)',color:'#fff',padding:'3px 12px',borderRadius:'20px',fontSize:'12px',fontWeight:700}}>Premium Member</span>
              <span style={{background:'#d4edda',color:'#155724',padding:'3px 12px',borderRadius:'20px',fontSize:'12px',fontWeight:700}}>● Active</span>
            </div>
          </div>

          <div style={{display:'flex',gap:'10px',paddingBottom:'8px'}}>
            {!editMode ? (
              <button className="btn-primary-premium" onClick={() => setEditMode(true)}><Edit2 size={15} style={{marginRight:'6px'}}/> Edit Profile</button>
            ) : (
              <>
                <button className="btn-outline-premium" onClick={() => setEditMode(false)}>Cancel</button>
                <button className="btn-primary-premium" onClick={handleSave} disabled={saving}>
                  {saved ? <><Check size={15} style={{marginRight:'6px'}}/>Saved!</> : saving ? 'Saving...' : <><Edit2 size={15} style={{marginRight:'6px'}}/>Save Changes</>}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="profile-main-grid" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'24px',marginTop:'24px'}}>
        {/* Left */}
        <div>
          <div className="glass-card profile-details-card" style={{marginBottom:'24px'}}>
            <div className="card-header" style={{marginBottom:'20px'}}>
              <h3 style={{margin:0,fontSize:'17px',fontWeight:700}}>General Information</h3>
              <p style={{margin:'4px 0 0',fontSize:'13px',color:'var(--text-muted)'}}>Basic account details</p>
            </div>
            <div className="profile-form-grid" style={{display:'flex',flexDirection:'column',gap:'14px'}}>
              {[
                { icon:<User size={14}/>, label:'Full Name', name:'name', type:'text', placeholder:'Your full name' },
                { icon:<Mail size={14}/>, label:'Email Address', name:'email', type:'email', placeholder:'your@email.com' },
                { icon:<Phone size={14}/>, label:'Phone Number', name:'phone', type:'text', placeholder:'+1 (555) 000-0000' },
              ].map(f => (
                <div key={f.name} className="form-item">
                  <label style={{fontSize:'12px',fontWeight:600,color:'var(--text-muted)',display:'flex',alignItems:'center',gap:'5px',marginBottom:'6px'}}>{f.icon} {f.label}</label>
                  <input
                    type={f.type} name={f.name} value={info[f.name]} onChange={handleChange}
                    placeholder={f.placeholder}
                    disabled={!editMode}
                    style={{width:'100%',padding:'10px 14px',border:'1.5px solid var(--border)',borderRadius:'10px',background:editMode?'var(--bg-primary)':'var(--bg-tertiary)',color:'var(--text-primary)',fontSize:'14px',outline:'none',cursor:editMode?'text':'default',transition:'var(--transition)'}}
                  />
                </div>
              ))}
            </div>
            {editMode && (
              <button
                onClick={handleSave} disabled={saving}
                style={{marginTop:'18px',width:'100%',padding:'12px',background:'var(--accent)',color:'#fff',border:'none',borderRadius:'12px',fontWeight:700,fontSize:'14px',cursor:'pointer',transition:'var(--transition)'}}
              >
                {saving ? '⏳ Saving...' : saved ? '✅ Saved!' : '💾 Save Changes'}
              </button>
            )}
          </div>

          {/* Security */}
          <div className="glass-card security-card">
            <div className="card-header" style={{marginBottom:'16px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                <ShieldCheck size={20} style={{color:'var(--accent)'}}/>
                <div>
                  <h3 style={{margin:0,fontSize:'16px',fontWeight:700}}>Safety & Security</h3>
                  <p style={{margin:'2px 0 0',fontSize:'12px',color:'var(--text-muted)'}}>Account protection settings</p>
                </div>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
              {[
                { title:'Password', sub:'Last changed 3 months ago', btn:'Update', color:'var(--accent)' },
                { title:'Two-Factor Auth', sub:'Currently disabled', btn:'Enable', color:'var(--success)' },
              ].map(s => (
                <div key={s.title} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 14px',background:'var(--bg-primary)',borderRadius:'10px',border:'1px solid var(--border)'}}>
                  <div>
                    <div style={{fontWeight:600,fontSize:'14px'}}>{s.title}</div>
                    <div style={{fontSize:'12px',color:'var(--text-muted)',marginTop:'2px'}}>{s.sub}</div>
                  </div>
                  <button onClick={()=>showToast(`${s.title} — coming soon!`, 'info')} style={{background:'none',border:`1.5px solid ${s.color}`,color:s.color,padding:'6px 14px',borderRadius:'8px',cursor:'pointer',fontSize:'13px',fontWeight:600}}>
                    {s.btn}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right */}
        <div>
          {/* Billing Address */}
          <div className="glass-card address-card" style={{marginBottom:'24px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'16px'}}>
              <MapPin size={20} style={{color:'var(--accent)'}}/>
              <h3 style={{margin:0,fontSize:'16px',fontWeight:700}}>Billing Address</h3>
            </div>
            <div style={{padding:'14px',background:'var(--bg-primary)',borderRadius:'10px',fontSize:'14px',lineHeight:'1.8',border:'1px solid var(--border)'}}>
              <strong>Work Studio</strong><br/>
              123 Design Lane<br/>
              Creative City, NY 10101<br/>
              United States
            </div>
            <button onClick={()=>showToast("Address manager — coming soon!", "info")} style={{marginTop:'12px',background:'none',border:'none',color:'var(--accent)',cursor:'pointer',fontSize:'13px',fontWeight:600,padding:0}}>
              <i className="fas fa-edit" style={{marginRight:'6px'}}></i>Manage Addresses
            </button>
          </div>

          {/* Plan & Billing */}
          <div className="glass-card billing-card" style={{marginBottom:'24px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'16px'}}>
              <CreditCard size={20} style={{color:'var(--accent)'}}/>
              <h3 style={{margin:0,fontSize:'16px',fontWeight:700}}>Plan & Billing</h3>
            </div>
            <div style={{padding:'20px',background:'linear-gradient(135deg, var(--accent), var(--accent-dark))',borderRadius:'12px',color:'#fff',marginBottom:'12px'}}>
              <div style={{fontSize:'13px',opacity:0.8,marginBottom:'4px'}}>Current Plan</div>
              <div style={{fontSize:'20px',fontWeight:800}}>Pro Designer Plan</div>
              <div style={{fontSize:'28px',fontWeight:900,marginTop:'8px'}}>$49.00<span style={{fontSize:'14px',fontWeight:400}}>/mo</span></div>
            </div>
            <button onClick={()=>showToast("Subscription details — coming soon!", "info")} style={{background:'none',border:'none',color:'var(--accent)',cursor:'pointer',fontSize:'13px',fontWeight:600,padding:0}}>
              <i className="fas fa-external-link-alt" style={{marginRight:'6px'}}></i>View Subscription
            </button>
          </div>

          {/* Stats */}
          <div className="glass-card" style={{padding:'20px'}}>
            <h3 style={{margin:'0 0 16px',fontSize:'16px',fontWeight:700}}>Account Stats</h3>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
              {[
                { label:'Projects', val: stats.totalProjects, icon:'fa-project-diagram', color:'#5C7CFA' },
                { label:'Designs', val: stats.totalDesigns, icon:'fa-paint-brush', color:'#fd79a8' },
                { label:'Materials', val: stats.totalMaterials, icon:'fa-layer-group', color:'#00b894' },
                { label:'Furniture', val: stats.totalFurniture, icon:'fa-couch', color:'var(--accent)' },
              ].map(s => (
                <div key={s.label} style={{padding:'14px',background:'var(--bg-primary)',borderRadius:'10px',border:'1px solid var(--border)',textAlign:'center'}}>
                  <i className={`fas ${s.icon}`} style={{color:s.color,fontSize:'20px',marginBottom:'8px',display:'block'}}></i>
                  <div style={{fontSize:'22px',fontWeight:800}}>{s.val}</div>
                  <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ProfileSettings;