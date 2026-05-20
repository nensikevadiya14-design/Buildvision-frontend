import { useRef, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import useStore from '../components/store/useStore';
import Topbar from '../components/Design_Platform/Topbar';
import Toolbar from '../components/Design_Platform/Toolbar';
import Sidebar from '../components/Design_Platform/Sidebar';
import Canvas2D from '../components/Design_Platform/Canvas2D';
import Canvas3D from '../components/Design_Platform/Canvas3D';
import Mini3D from '../components/Design_Platform/Mini3D';
import CanvasToolbar from '../components/Design_Platform/CanvasToolbar';
import ZoomControls from '../components/Design_Platform/ZoomControls';
import StatusBar from '../components/Design_Platform/StatusBar';
import Notifications from '../components/Design_Platform/Notifications';
import { TemplatesModal, ModulesModal, ExportModal, NewProjectModal, CostModal, SaveProjectModal } from '../components/Design_Platform/Modals';
import { TPLS } from '../components/data/templates';
import { findFurniture } from '../components/data/furniture';

const DARK  = {'--bg':'#0d0e13','--surface':'#15171e','--surface2':'#1c1e27','--surface3':'#232630','--border':'#2a2d3a','--accent':'#4f8aff','--accent2':'#7c5cfc','--green':'#3ecf8e','--orange':'#ff9f43','--red':'#ff6b6b','--text':'#e8eaf0','--text2':'#9ca3b0','--text3':'#4a5060'};
const LIGHT = {'--bg':'#f0f2f7','--surface':'#ffffff','--surface2':'#f4f5f9','--surface3':'#e8eaf0','--border':'#d0d4e0','--accent':'#2563eb','--accent2':'#7c3aed','--green':'#059669','--orange':'#d97706','--red':'#dc2626','--text':'#111827','--text2':'#4b5563','--text3':'#9ca3af'};

export default function Editor() {
  const { darkMode, undo, redo, notify, pushHistory, addObject, setTool, view, loadFromDB, dbConnected, dbStatus,
    setView, tool, zoom, setZoom, panX, panY, setPan, hIdx, hist, loadTemplate,
  } = useStore();
  const [modal, setModal] = useState(null);
  const fitRef = useRef(null);

  const location = useLocation();

  // Template Initialization from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const templateCat = params.get('template');
    
    if (templateCat) {
      console.log(`[EDITOR] Template detected: ${templateCat}. Skipping auto-load.`);
      loadTemplate(templateCat);
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    // Default loading sequence (if no template)
    (async () => {
      try {
        const loaded = await loadFromDB(notify);
        if (!loaded) {
          const saved = localStorage.getItem('sf_proj');
          if (saved) {
            const d = JSON.parse(saved);
            useStore.getState().setScene(d.rooms || [], d.objects || [], d.walls || []);
            if (d.name) useStore.getState().setProjectName(d.name);
            notify('Restored from local backup');
          } else {
            // Default blank state or landing template
            const tpl = TPLS['Flat / Apartment']?.[1];
            if (tpl) {
              const nr = tpl.rooms.map((r, i) => ({ ...r, id: 'r_' + i + '_init', color: r.c || r.color || '#f0ece8' }));
              const no = [];
              (tpl.furnPlaced || []).forEach((f, i) => {
                const fd = findFurniture(f.n); if (!fd) return;
                no.push({ id: 'o_' + i + '_init', type: 'furn', nm: fd.n, n: fd.n, i: fd.i || '', x: f.x || 80, y: f.y || 80, w: fd.w, h: fd.h, c: fd.c, s: fd.s || 'rect', rot: f.rot || 0, op: fd.op || 1, h3: fd.h3 || 60 });
              });
              useStore.getState().setScene(nr, no, []);
            }
          }
        }
      } catch (err) {
        console.warn('Load Error:', err);
      }
      useStore.getState().pushHistory();
      setTimeout(() => fitRef.current?.(), 350);
    })();
  }, [location.search, loadTemplate]); // Run when location changes (initial mount)

  useEffect(() => { useStore.getState()._fitScreen = () => fitRef.current?.(); }, []);



  // ─── Autosave to localStorage every 30s as backup ────
  useEffect(() => {
    const iv = setInterval(() => {
      const s = useStore.getState();
      try {
        localStorage.setItem('sf_proj', JSON.stringify({
          rooms: s.rooms, objects: s.objects, walls: s.walls,
          name: s.projectName, projectId: s.projectId,
        }));
      } catch {}
    }, 30000);
    return () => clearInterval(iv);
  }, []);

  // ─── Keyboard shortcuts ───────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 'z' && !e.shiftKey) { undo(); e.preventDefault(); return; }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { redo(); e.preventDefault(); return; }
      if (ctrl && e.key === 's') { setModal('save'); e.preventDefault(); return; }
      if (e.key === 'Escape') { useStore.getState().setSelectedId(null); useStore.getState().setSel3Id(null); setModal(null); return; }
      const toolKeys = { s: 'select', w: 'wall', r: 'room', m: 'measure' };
      if (toolKeys[e.key]) setTool(toolKeys[e.key]);
      if (e.key === 'f') fitRef.current?.();
      if (e.key === 'c') setModal('cost');
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        const s = useStore.getState(), sel = s.getSel(); if (!sel) return;
        const step = e.shiftKey ? s.snapSize : 5;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        if (s.rooms.find(r => r.id === sel.id)) s.updateRoom(sel.id, { x: sel.x + dx, y: sel.y + dy });
        else s.updateObject(sel.id, { x: sel.x + dx, y: sel.y + dy });
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cssVars = darkMode ? DARK : LIGHT;

  // DB status indicator color
  const dbIndicator = dbStatus === 'saving' ? '#ff9f43'
    : dbStatus === 'saved' ? '#3ecf8e'
    : dbStatus === 'error' ? '#ff6b6b'
    : dbConnected ? '#3ecf8e' : '#ff6b6b';

  return (
    <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", background: 'var(--bg)', color: 'var(--text)', height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', userSelect: 'none', ...cssVars }}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px;}
        select{background:var(--surface2);border:1px solid var(--border);border-radius:5px;color:var(--text);font-size:11px;padding:0 6px;height:25px;outline:none;width:100%;}
        input[type=range]{accent-color:var(--accent);}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
        @keyframes slin{from{transform:translateX(105%);opacity:0}to{transform:none;opacity:1}}
      `}</style>

      {/* DB status dot in top-right corner */}
      <div title={`MongoDB: ${dbConnected ? 'Connected' : 'Offline'} | Save: ${dbStatus}`}
        style={{ position: 'fixed', top: 8, right: 8, zIndex: 9999, display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text3)', pointerEvents: 'none' }}>
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: dbIndicator, boxShadow: `0 0 6px ${dbIndicator}`, animation: dbStatus === 'saving' ? 'pulse 1s infinite' : 'none' }} />
        {dbStatus === 'saving' ? 'Saving...' : dbConnected ? 'DB' : 'Offline'}
      </div>

      <Topbar
        onNewProject={() => setModal('new')}
        onExport={() => setModal('export')}
        onTemplates={() => setModal('templates')}
        onModules={() => setModal('modules')}
        onCostModal={() => setModal('cost')}
        onSave={() => setModal('save')}
      />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Toolbar />
        <Sidebar />
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <Canvas2D onFitScreen={fitRef} />
          <Mini3D />
          <Canvas3D />
          <CanvasToolbar />
          <ZoomControls onFit={() => fitRef.current?.()} />
        </div>
      </div>

      <StatusBar />
      <Notifications />

      {modal === 'templates' && <TemplatesModal onClose={() => setModal(null)} />}
      {modal === 'modules'   && <ModulesModal   onClose={() => setModal(null)} />}
      {modal === 'export'    && <ExportModal    onClose={() => setModal(null)} />}
      {modal === 'new'       && <NewProjectModal onClose={() => setModal(null)} />}
      {modal === 'cost'      && <CostModal       onClose={() => setModal(null)} />}
      {modal === 'save'      && <SaveProjectModal onClose={() => setModal(null)} />}
    </div>
  );
}
