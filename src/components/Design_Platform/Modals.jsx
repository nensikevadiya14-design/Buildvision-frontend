import { useState } from 'react';
import useStore from '../store/useStore';
import { TPLS, MODULES } from '../data/templates';
import { findFurniture, getCost } from '../data/furniture';
import { computeCosts } from '../utils/costEstimator';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

function Modal({ id, title, children, width = 520, onClose }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, maxHeight: '82vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', width, boxShadow: '0 8px 40px rgba(0,0,0,.6)' }}>
        <div style={{ padding: '13px 15px 10px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
          <button onClick={onClose} style={{ width: 24, height: 24, borderRadius: 5, border: 'none', cursor: 'pointer', background: 'var(--surface2)', color: 'var(--text2)', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function TemplatesModal({ onClose }) {
  const [activeCat, setActiveCat] = useState(Object.keys(TPLS)[0]);
  const { pushHistory, notify } = useStore();

  const loadTpl = (cat, idx) => {
    const tpl = TPLS[cat]?.[idx];
    if (!tpl) return;
    pushHistory();
    const newRooms = tpl.rooms.map((r, i) => ({ ...r, id: 'r_' + i + '_' + Date.now(), color: r.c || r.color || '#f0ece8' }));
    const newObjs = [];
    (tpl.furnPlaced || []).forEach((f, i) => {
      const fd = findFurniture(f.n);
      if (!fd) return;
      newObjs.push({ id: 'o_' + i + '_' + Date.now(), type: 'furn', nm: fd.n, n: fd.n, i: fd.i || '', x: f.x || 80, y: f.y || 80, w: fd.w, h: fd.h, c: fd.c, s: fd.s || 'rect', rot: f.rot || 0, op: fd.op || 1, h3: fd.h3 || 60 });
    });
    useStore.getState().setScene(newRooms, newObjs, []);
    notify('Loaded: ' + tpl.nm, 'success');
    onClose();
  };

  const cats = Object.keys(TPLS);
  const items = TPLS[activeCat] || [];
  const bgColors = ['#f0ece0', '#e8ecf0', '#f8f0e8', '#f0f0f8', '#e8f0e8', '#f8e8f0', '#eef0f4', '#f0f8e0'];

  return (
    <Modal title="Choose Template" width={820} onClose={onClose}>
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 14px', overflowX: 'auto' }}>
        {cats.map(c => (
          <div key={c} onClick={() => setActiveCat(c)} style={{ padding: '8px 11px', fontSize: 11, fontWeight: 500, cursor: 'pointer', borderBottom: '2px solid ' + (activeCat === c ? 'var(--accent)' : 'transparent'), color: activeCat === c ? 'var(--accent)' : 'var(--text2)', whiteSpace: 'nowrap' }}>{c}</div>
        ))}
      </div>
      <div style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
        {items.map((t, i) => (
          <div key={t.nm} onClick={() => loadTpl(activeCat, i)}
            style={{ borderRadius: 8, overflow: 'hidden', cursor: 'pointer', border: '2px solid var(--border)', transition: 'all .2s', background: 'var(--surface2)' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; }}
          >
            <div style={{ background: bgColors[i % bgColors.length], aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, position: 'relative' }}>
              {(t.rooms || []).length} rooms
              <span style={{ position: 'absolute', top: 4, right: 4, background: t.furnPlaced?.length ? 'var(--green)' : 'var(--accent)', color: t.furnPlaced?.length ? '#0d0e13' : '#fff', fontSize: 8, borderRadius: 3, padding: '1px 4px', fontWeight: 600 }}>
                {t.furnPlaced?.length ? 'Furnished' : (t.rooms || []).length + ' rooms'}
              </span>
            </div>
            <div style={{ fontWeight: 600, fontSize: 11, padding: '4px 8px 2px' }}>{t.nm}</div>
            <div style={{ fontSize: 9, color: 'var(--text3)', padding: '0 8px 6px' }}>{t.ds}</div>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export function ModulesModal({ onClose }) {
  const [activeCat, setActiveCat] = useState('Classic');
  const { pushHistory, addObject, notify } = useStore();
  const cats = [...new Set(MODULES.map(m => m.cat || 'Classic'))];
  const catColors = { Classic: 'rgba(79,138,255,.08)', Modern: 'rgba(62,207,142,.08)', 'Wabi-Sabi': 'rgba(255,159,67,.08)', Luxury: 'rgba(124,92,252,.08)', Indian: 'rgba(255,107,107,.08)' };
  const catAccents = { Classic: 'var(--accent)', Modern: 'var(--green)', 'Wabi-Sabi': 'var(--orange)', Luxury: 'var(--accent2)', Indian: 'var(--red)' };

  const placeModule = (m) => {
    pushHistory();
    m.items.forEach((item, i) => {
      const f = findFurniture(item.n);
      if (!f) return;
      addObject({ type: 'furn', nm: f.n, n: f.n, i: f.i || '', x: 200 + (item.dx || 0), y: 200 + (item.dy || 0), w: f.w, h: f.h, c: f.c, s: f.s || 'rect', rot: 0, op: f.op || 1, h3: f.h3 || 60 });
    });
    notify('Placed: ' + m.nm, 'success');
    onClose();
  };

  const items = MODULES.filter(m => (m.cat || 'Classic') === activeCat);
  return (
    <Modal title="Room Modules" width={700} onClose={onClose}>
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 14px', overflowX: 'auto' }}>
        {cats.map(c => (
          <div key={c} onClick={() => setActiveCat(c)} style={{ padding: '8px 11px', fontSize: 11, fontWeight: 500, cursor: 'pointer', borderBottom: '2px solid ' + (activeCat === c ? 'var(--accent)' : 'transparent'), color: activeCat === c ? 'var(--accent)' : 'var(--text2)', whiteSpace: 'nowrap' }}>{c}</div>
        ))}
      </div>
      <div style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 9 }}>
        {items.map(m => (
          <div key={m.nm} onClick={() => placeModule(m)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, background: catColors[activeCat] || 'rgba(79,138,255,.08)', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', transition: 'all .15s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = catAccents[activeCat] || 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <div style={{ width: 36, height: 36, background: 'var(--surface3)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📦</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{m.nm}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{m.ds}</div>
              <div style={{ fontSize: 10, color: catAccents[activeCat] || 'var(--accent)', marginTop: 2 }}>{m.items.length} pieces</div>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export function ExportModal({ onClose }) {
  const { rooms, objects, walls, projectName, notify, view } = useStore();
  const [expType, setExpType] = useState(view || '2d');
  const [format, setFormat] = useState('png');
  const [loading, setLoading] = useState(false);

  const performExport = async () => {
    setLoading(true);
    const prevView = view;
    
    // If exporting a different view, switch to it temporarily to ensure it captures current state
    if ((expType === '2d' || expType === '3d') && expType !== view && format !== 'json') {
      useStore.getState().setView(expType);
      // Give time for the scene to render / textures to load
      await new Promise(r => setTimeout(r, expType === '3d' ? 400 : 100));
    }

    try {
      const canvas = document.querySelector(`canvas[data-thumbnail="${expType}"]`);
      if (!canvas) {
        notify(`Could not find ${expType.toUpperCase()} canvas`, 'error');
        setLoading(false);
        if (expType !== prevView) useStore.getState().setView(prevView);
        return;
      }

      const fileName = (projectName || 'design') + '_' + expType;

      if (format === 'json') {
        const data = JSON.stringify({ name: projectName, rooms, objects, walls, exportedAt: new Date().toISOString() }, null, 2);
        const b = new Blob([data], { type: 'application/json' });
        const a = document.createElement('a');
        a.download = fileName + '.json';
        a.href = URL.createObjectURL(b);
        a.click();
        notify('JSON configuration exported', 'success');
      } 
      else if (format === 'pdf') {
        const imgData = canvas.toDataURL('image/png', 1.0);
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? 'l' : 'p',
          unit: 'px',
          format: [canvas.width, canvas.height]
        });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(fileName + '.pdf');
        notify('PDF document exported', 'success');
      } 
      else {
        // PNG or JPG
        const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
        const ext = format === 'jpg' ? 'jpg' : 'png';
        const a = document.createElement('a');
        a.download = fileName + '.' + ext;
        a.href = canvas.toDataURL(mime, 0.9);
        a.click();
        notify(format.toUpperCase() + ' image exported', 'success');
      }
      
      // We don't close immediately if we want to allow more exports, 
      // but user asked for it to be like a save/download flow.
      // Actually, let's keep it open for a second so they see the success, then close.
      setTimeout(onClose, 500);
    } catch (err) {
      console.error(err);
      notify('Export failed: ' + err.message, 'error');
    } finally {
      if (expType !== prevView) {
        useStore.getState().setView(prevView);
      }
      setLoading(false);
    }
  };

  const OptionBtn = ({ active, onClick, children, icon }) => (
    <button onClick={onClick} style={{
      flex: 1, height: 44, borderRadius: 8, border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
      background: active ? 'var(--accent)' : 'var(--surface2)',
      color: active ? '#fff' : 'var(--text)',
      cursor: 'pointer', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: active ? 'scale(1.02)' : 'none',
      boxShadow: active ? '0 4px 12px rgba(79,138,255,0.3)' : 'none'
    }}>
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );

  return (
    <Modal title="Export Design" width={400} onClose={onClose}>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
        
        {/* Step 1: Select Type */}
        <div>
          <label style={{ display: 'block', marginBottom: 10, fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>1. Select View Mode</label>
          <div style={{ display: 'flex', gap: 10 }}>
            <OptionBtn active={expType === '2d'} onClick={() => setExpType('2d')} icon="📐">2D Plan</OptionBtn>
            <OptionBtn active={expType === '3d'} onClick={() => setExpType('3d')} icon="🧊">3D Model</OptionBtn>
          </div>
        </div>

        {/* Step 2: Select Format */}
        <div>
          <label style={{ display: 'block', marginBottom: 10, fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>2. Select File Format</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {[
              { id: 'png', label: 'PNG Image', icon: '🖼️' },
              { id: 'jpg', label: 'JPG Image', icon: '📷' },
              { id: 'pdf', label: 'PDF Document', icon: '📄' },
              { id: 'json', label: 'JSON Data', icon: '⚙️' }
            ].map(f => (
              <div key={f.id} onClick={() => setFormat(f.id)} style={{
                padding: '10px 12px', borderRadius: 8, border: '1px solid ' + (format === f.id ? 'var(--accent)' : 'var(--border)'),
                background: format === f.id ? 'rgba(79,138,255,0.1)' : 'var(--surface2)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: '0.2s'
              }}>
                <span style={{ fontSize: 16 }}>{f.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: format === f.id ? 'var(--accent)' : 'var(--text)' }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <button onClick={onClose} style={{ flex: 1, height: 46, borderRadius: 10, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
            Cancel
          </button>
          <button 
            disabled={loading}
            onClick={performExport} 
            style={{ 
              flex: 2, height: 46, borderRadius: 10, border: 'none', 
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))', 
              color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700,
              boxShadow: '0 4px 15px rgba(79,138,255,0.4)',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Processing...' : 'Download Design'}
          </button>
        </div>

        <p style={{ fontSize: 10, color: 'var(--text3)', textAlign: 'center', margin: 0 }}>
          The exported file will include your current design {expType === '3d' ? 'from its current camera angle' : ''}.
        </p>
      </div>
    </Modal>
  );
}

export function NewProjectModal({ onClose }) {
  const { notify, pushHistory, addRoom, setScene, setProjectName } = useStore();
  const create = () => {
    const name = document.getElementById('np-n')?.value || 'My Design';
    const w = parseInt(document.getElementById('np-w')?.value || '12') * 20;
    const h = parseInt(document.getElementById('np-h')?.value || '10') * 20;
    setProjectName(name);
    pushHistory();
    setScene([{ id: 'r_0_' + Date.now(), x: 80, y: 80, w, h, nm: 'Main Room', color: '#f0ece8' }], [], []);
    notify('New project: ' + name, 'success');
    onClose();
  };
  return (
    <Modal title="New Project" width={360} onClose={onClose}>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 3, fontSize: 11, color: 'var(--text2)' }}>Project Name</label>
          <input id="np-n" defaultValue="My Design" style={{ width: '100%', height: 30, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '0 8px', color: 'var(--text)', fontSize: 11, outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 3, fontSize: 11, color: 'var(--text2)' }}>Width (m)</label>
            <input type="number" id="np-w" defaultValue="12" min="3" max="60" style={{ width: '100%', height: 30, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '0 8px', color: 'var(--text)', fontSize: 11, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 3, fontSize: 11, color: 'var(--text2)' }}>Depth (m)</label>
            <input type="number" id="np-h" defaultValue="10" min="3" max="60" style={{ width: '100%', height: 30, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '0 8px', color: 'var(--text)', fontSize: 11, outline: 'none', boxSizing: 'border-box' }} />
          </div>
        </div>
        <button onClick={create} style={{ height: 36, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500 }}>Create</button>
      </div>
    </Modal>
  );
}

export function CostModal({ onClose }) {
  const { rooms, objects } = useStore();
  const { area, areaSqft, grouped, furniMin, furniMax, civilTotal, civilBreakdown, grandMin, grandMax, gstMin, gstMax, totalMin, totalMax } = computeCosts(rooms, objects);
  const sortedKeys = Object.keys(grouped).sort((a, b) => (grouped[b].lo * grouped[b].qty) - (grouped[a].lo * grouped[a].qty));
  const tierCol = (lo) => lo >= 20000 ? '#ff9f43' : lo >= 8000 ? '#4f8aff' : '#3ecf8e';

  return (
    <Modal title="💰 Cost Estimator" width={520} onClose={onClose}>
      <div style={{ padding: 14 }}>
        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, marginBottom: 14 }}>
          {[['area.toFixed(1)', 'm²', 'var(--accent)'], [areaSqft, 'sqft', 'var(--green)'], [rooms.length, 'rooms', 'var(--accent2)'], [objects.length, 'pieces', 'var(--orange)']].map(([val, label, color], i) => (
            <div key={i} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: 8, textAlign: 'center', fontSize: 16, lineHeight: 1.4 }}>
              <b style={{ color }}>{i === 0 ? area.toFixed(1) : val}</b><br />
              <small style={{ fontSize: 10, color: 'var(--text3)' }}>{label}</small>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 9, color: 'var(--green)', background: 'rgba(62,207,142,.08)', border: '1px solid rgba(62,207,142,.2)', borderRadius: 5, padding: '4px 8px', marginBottom: 10, textAlign: 'center' }}>⚡ Cost updates live as you add or remove furniture</div>

        {/* Furniture */}
        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>🛋 Furniture & Fittings</div>
        {sortedKeys.length === 0 && <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text3)', fontSize: 11 }}>No furniture placed yet.</div>}
        {sortedKeys.map(nm => {
          const g = grouped[nm];
          const loK = (g.lo / 1000).toFixed(0), hiK = (g.hi / 1000).toFixed(0);
          const tLoK = (g.lo * g.qty / 1000).toFixed(0), tHiK = (g.hi * g.qty / 1000).toFixed(0);
          return (
            <div key={nm} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 32, height: 32, borderRadius: 6, background: g.c || '#888', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>📦</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nm}</div>
                <div style={{ fontSize: 9, color: 'var(--text3)' }}>each: ₹{loK}k – ₹{hiK}k</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: tierCol(g.lo) }}>₹{tLoK}k–{tHiK}k</div>
                <div style={{ fontSize: 9, color: 'var(--text3)', background: 'var(--surface3)', borderRadius: 4, padding: '1px 5px', display: 'inline-block', marginTop: 1 }}>×{g.qty}</div>
              </div>
            </div>
          );
        })}
        {sortedKeys.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', fontSize: 12, fontWeight: 700, color: 'var(--accent)', borderTop: '2px solid var(--border)', marginTop: 3, marginBottom: 12 }}>
            <span>Furniture Total</span><span>₹{(furniMin / 1000).toFixed(0)}k – ₹{(furniMax / 1000).toFixed(0)}k</span>
          </div>
        )}

        {/* Civil */}
        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>🏗 Civil & Interior Work</div>
        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 7, padding: 8, marginBottom: 12 }}>
          {civilBreakdown.map(r => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, padding: '3px 0', borderBottom: '1px solid rgba(255,255,255,.04)' }}>
              <span style={{ color: 'var(--text2)' }}>{r.label} <span style={{ color: 'var(--text3)' }}>{r.rate}</span></span>
              <span style={{ color: 'var(--text)', fontWeight: 500 }}>₹{(r.cost / 1000).toFixed(0)}k</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0 0', fontSize: 11, fontWeight: 700, color: 'var(--accent2)', borderTop: '1px solid var(--border)', marginTop: 3 }}>
            <span>Civil Total</span><span>₹{(civilTotal / 1000).toFixed(0)}k</span>
          </div>
        </div>

        {/* Grand total */}
        <div style={{ background: 'linear-gradient(135deg,rgba(79,138,255,.14),rgba(124,92,252,.14))', border: '1px solid rgba(79,138,255,.35)', borderRadius: 12, padding: '16px 16px 12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text2)', marginBottom: 3 }}>
            <span>Sub-total</span><span>₹{(grandMin / 100000).toFixed(2)}L – ₹{(grandMax / 100000).toFixed(2)}L</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text2)', marginBottom: 10 }}>
            <span>GST 12%</span><span>₹{(gstMin / 1000).toFixed(0)}k – ₹{(gstMax / 1000).toFixed(0)}k</span>
          </div>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>Grand Total (incl. GST)</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--accent)', letterSpacing: '-.5px', lineHeight: 1 }}>₹{totalMin}L</div>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text2)', marginTop: 2 }}>— ₹{totalMax}L</div>
          <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 8, paddingTop: 6, borderTop: '1px solid rgba(255,255,255,.1)' }}>📍 Mid-range Indian market · {area.toFixed(1)} m² · {rooms.length} rooms · {objects.length} pieces</div>
        </div>
      </div>
    </Modal>
  );
}
export function SaveProjectModal({ onClose }) {
  const { projectName, setProjectName, saveProject, notify, projectStyle, setProjectStyle } = useStore();
  const [name, setName] = useState(projectName || 'My Design');

  const handleSave = async () => {
    if (!name.trim()) {
      notify('Please enter a project name', 'warn');
      return;
    }
    
    // Capture thumbnail
    let imgData = null;
    try {
      const canvas3d = document.querySelector('canvas[data-thumbnail="3d"]');
      const canvas2d = document.querySelector('canvas[data-thumbnail="2d"]');
      const targetCanvas = canvas3d || canvas2d || document.querySelector('canvas');
      if (targetCanvas) imgData = targetCanvas.toDataURL('image/jpeg', 0.85);
    } catch (e) {
      console.warn('Could not capture thumbnail', e);
    }

    setProjectName(name);
    // We call saveProject after a small delay to ensure store is updated
    setTimeout(async () => {
      await saveProject(imgData);
      onClose();
    }, 100);
  };

  const bhkTypes = ["1BHK", "2BHK", "3BHK", "4BHK", "5BHK"];

  return (
    <Modal title="Save Project" width={380} onClose={onClose}>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0, lineHeight: 1.5 }}>
          Enter a name and select the BHK type for your design.
        </p>
        
        <div>
          <label style={{ display: 'block', marginBottom: 5, fontSize: 11, color: 'var(--text2)', fontWeight: 600 }}>Project Name</label>
          <input 
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            style={{ 
              width: '100%', height: 38, background: 'var(--surface2)', 
              border: '1px solid var(--border)', borderRadius: 8, 
              padding: '0 10px', color: 'var(--text)', fontSize: 12, 
              outline: 'none', boxSizing: 'border-box' 
            }} 
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 7, fontSize: 11, color: 'var(--text2)', fontWeight: 600 }}>Project Type</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {bhkTypes.map(type => (
              <button
                key={type}
                onClick={() => setProjectStyle(type)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  border: '1px solid ' + (projectStyle === type ? 'var(--accent)' : 'var(--border)'),
                  background: projectStyle === type ? 'var(--accent)' : 'var(--surface2)',
                  color: projectStyle === type ? '#fff' : 'var(--text2)',
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: '0.2s'
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button onClick={onClose} style={{ flex: 1, height: 36, background: 'transparent', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>Cancel</button>
          <button onClick={handleSave} style={{ flex: 2, height: 36, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Save Design</button>
        </div>
      </div>
    </Modal>
  );
}
