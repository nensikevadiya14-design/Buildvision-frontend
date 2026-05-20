import { useState } from 'react';
import useStore from '../store/useStore';
import { computeCosts } from '../utils/costEstimator';
import { TPLS } from '../data/templates';
import { findFurniture } from '../data/furniture';

export default function Topbar({ onNewProject, onExport, onTemplates, onModules, onCostModal, onSave }) {
  const {
    view, setView, undo, redo, hIdx, hist, unit, setUnit,
    darkMode, setDarkMode, projectName,
    gridOn, setGridOn, snapOn, setSnapOn, measureOn, setMeasureOn,
    rooms, objects, walls, clearAll, notify, openSidebar,
    autoFurnish, checkCollisions,
  } = useStore();

  const { liveBadge } = computeCosts(rooms, objects);
  const canUndo = hIdx > 0;
  const canRedo = hIdx < hist.length - 1;

  const bhkTabs = [
    { label: '1 BHK', idx: 1 }, { label: '2 BHK', idx: 2 },
    { label: '3 BHK', idx: 3 }, { label: 'Studio', idx: 0 },
  ];

  const loadBHK = (idx) => {
    if (!confirm('Load BHK template? This will replace current layout.')) return;
    const tpl = TPLS['Flat / Apartment'][idx];
    if (!tpl) return;
    useStore.getState().pushHistory();
    const newRooms = tpl.rooms.map((r, i) => ({ ...r, id: 'r_' + i + '_' + Date.now(), color: r.c || r.color || '#f0ece8' }));
    const newObjs = [];
    (tpl.furnPlaced || []).forEach((f, i) => {
      const fd = findFurniture(f.n);
      if (!fd) return;
      newObjs.push({ id: 'o_' + i + '_' + Date.now(), type: 'furn', nm: fd.n, n: fd.n, i: fd.i || '', x: f.x || 80, y: f.y || 80, w: fd.w, h: fd.h, c: fd.c, s: fd.s || 'rect', rot: f.rot || 0, op: fd.op || 1, h3: fd.h3 || 60 });
    });
    useStore.getState().setScene(newRooms, newObjs, []);
    notify('Loaded: ' + tpl.nm, 'success');
  };

  const [activeBHK, setActiveBHK] = useState(1);

  const tb = (label, onClick, type = 'g', title) => (
    <button key={label} title={title} onClick={onClick} style={{
      height: 28, padding: '0 9px', borderRadius: 6, border: 'none', cursor: 'pointer',
      fontFamily: 'inherit', fontSize: 11, fontWeight: 500,
      display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', flexShrink: 0,
      background: type === 'p' ? 'var(--accent)' : type === 's' ? 'var(--green)' : 'transparent',
      color: type === 'p' ? '#fff' : type === 's' ? '#0d0e13' : 'var(--text2)',
      transition: 'all .15s',
    }}>
      {label}
    </button>
  );

  return (
    <div style={{
      height: 50, background: 'var(--surface)', borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', padding: '0 10px', gap: 5,
      flexShrink: 0, zIndex: 100, overflowX: 'auto',
    }}>
      <div style={{
        fontWeight: 800, fontSize: 16, whiteSpace: 'nowrap', marginRight: 4,
        background: 'linear-gradient(135deg,var(--accent),var(--accent2))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>DesignStudio</div>

      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />
      {tb('New', onNewProject)}
      {tb('Templates', onTemplates)}
      {tb('Modules', onModules)}
      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      <div style={{ 
        color: 'var(--text)', fontSize: 13, fontWeight: 700, 
        padding: '0 8px', minWidth: 60, maxWidth: 180,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
      }} title={projectName}>
        {projectName || 'Unnamed Project'}
      </div>
      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      <div style={{ display: 'flex', gap: 3, alignItems: 'center', flexShrink: 0 }}>
        <span style={{ fontSize: 10, color: 'var(--text3)', whiteSpace: 'nowrap' }}>BHK:</span>
        {bhkTabs.map((t, i) => (
          <button key={t.label} onClick={() => { loadBHK(t.idx); setActiveBHK(i); }} style={{
            height: 24, padding: '0 9px', borderRadius: 5, border: 'none', cursor: 'pointer',
            fontSize: 11, fontWeight: 500, transition: 'all .15s',
            background: activeBHK === i ? 'var(--accent)' : 'transparent',
            color: activeBHK === i ? '#fff' : 'var(--text2)',
          }}>{t.label}</button>
        ))}
      </div>
      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      <button onClick={undo} disabled={!canUndo} title="Ctrl+Z" style={{
        width: 26, height: 26, borderRadius: 5, border: 'none', cursor: canUndo ? 'pointer' : 'default',
        background: 'transparent', color: 'var(--text2)', fontSize: 13, opacity: canUndo ? 1 : 0.3,
      }}>↩</button>
      <button onClick={redo} disabled={!canRedo} title="Ctrl+Y" style={{
        width: 26, height: 26, borderRadius: 5, border: 'none', cursor: canRedo ? 'pointer' : 'default',
        background: 'transparent', color: 'var(--text2)', fontSize: 13, opacity: canRedo ? 1 : 0.3,
      }}>↪</button>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 6, padding: 2, flexShrink: 0 }}>
        {['2d', '3d'].map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            height: 22, padding: '0 10px', borderRadius: 4, border: 'none', cursor: 'pointer',
            fontSize: 11, fontWeight: 600, fontFamily: 'inherit', transition: 'all .15s',
            background: view === v ? 'var(--accent)' : 'transparent',
            color: view === v ? '#fff' : 'var(--text2)',
          }}>{v.toUpperCase()}</button>
        ))}
      </div>
      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      {tb('Measure', () => { setMeasureOn(!measureOn); notify(measureOn ? 'Measurements off' : 'Measurements on'); })}
      <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 5, padding: 2, flexShrink: 0 }}>
        {['m', 'ft'].map(u => (
          <button key={u} onClick={() => setUnit(u)} style={{
            height: 20, padding: '0 7px', borderRadius: 3, border: 'none', cursor: 'pointer',
            fontSize: 10, fontWeight: 600, fontFamily: 'inherit', transition: 'all .15s',
            background: unit === u ? 'var(--accent)' : 'transparent',
            color: unit === u ? '#fff' : 'var(--text3)',
          }}>{u}</button>
        ))}
      </div>

      <div onClick={onCostModal} title="Live cost estimate" style={{
        display: 'flex', alignItems: 'center', gap: 5,
        background: 'rgba(79,138,255,.1)', border: '1px solid rgba(79,138,255,.3)',
        borderRadius: 6, padding: '0 9px', height: 28, flexShrink: 0, cursor: 'pointer',
      }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
        <span style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em' }}>Est. Cost</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>{liveBadge}</span>
      </div>

      {tb('Cost', onCostModal)}
      {tb('Check', () => checkCollisions())}
      {tb('Save', onSave, 's')}
      <button onClick={() => { setDarkMode(!darkMode); notify(darkMode ? 'Light theme' : 'Dark theme', 'info'); }} style={{
        width: 30, height: 28, borderRadius: 6, border: '1px solid var(--border)',
        cursor: 'pointer', background: 'var(--surface2)', color: 'var(--text2)', fontSize: 14,
      }}>{darkMode ? '🌙' : '☀️'}</button>
      {tb('Export', onExport, 'p')}
    </div>
  );
}
