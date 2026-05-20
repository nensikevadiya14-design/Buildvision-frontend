import { useRef, useEffect, useCallback, useState } from 'react';
import useStore, { uid } from '../store/useStore';
import { drawGrid, worldPos } from '../utils/gridSystem';
import { hitTest, fitToScreen } from '../utils/objectTransform';
import { drawRoom, drawObject, drawWall, drawMeasureLine, drawTempRoom } from '../utils/canvas2DRenderer';
import { findFurniture, OPENINGS } from '../data/furniture';
import ContextMenu from './ContextMenu';

export default function Canvas2D({ onFitScreen }) {
  const cvRef = useRef(null);
  const gcvRef = useRef(null);
  const containerRef = useRef(null);
  const [ctxMenuPos, setCtxMenuPos] = useState(null);
  const stateRef = useRef({});
  const animRef = useRef({
    currentX: 0, currentY: 0, currentZoom: 1,
    targetX: 0, targetY: 0, targetZoom: 1,
    lastStoreSync: 0, needsRedraw: true, raf: null
  });
  
  const drawingRef = useRef({ active: false, start: null, wallStart: null, measPt: null });
  const panRef = useRef({ active: false, startX: 0, startY: 0 });
  const dragRef = useRef({ active: false, obj: null, offX: 0, offY: 0 });

  const { 
    zoom, panX, panY, setZoom, setPan, gridOn, snapOn, snapSize, 
    measureOn, tool, unit, rooms, objects, walls, selectedId, 
    setSelectedId, openSidebar, addObject, addRoom, addWall, 
    pushHistory, updateObject, updateRoom, notify, view, darkMode 
  } = useStore();

  useEffect(() => {
    const a = animRef.current;
    // Only sync from store if we're not middle of manual user manipulation
    if (!a._syncTimer && !panRef.current.active && !dragRef.current.active) {
      a.targetX = panX; a.targetY = panY; a.targetZoom = zoom;
      a.needsRedraw = true;
    }
  }, [panX, panY, zoom]);

  useEffect(() => {
    stateRef.current = { zoom, panX, panY, snapOn, snapSize, tool, rooms, objects, walls, selectedId, measureOn, unit, gridOn, darkMode };
    animRef.current.needsRedraw = true;
  });

  const getSize = () => {
    const el = containerRef.current;
    return el ? { w: el.clientWidth, h: el.clientHeight } : { w: 800, h: 600 };
  };

  const redraw = useCallback((vx, vy, vz) => {
    const s = stateRef.current;
    const ctx = cvRef.current?.getContext('2d');
    const gctx = gcvRef.current?.getContext('2d');
    const { w, h } = getSize();
    if (!ctx || !gctx) return;
    
    drawGrid(gctx, w, h, vx, vy, vz, s.snapSize, s.darkMode);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(vx, vy);
    ctx.scale(vz, vz);
    
    s.rooms.forEach(r => drawRoom(ctx, r, s.selectedId, vz, s.measureOn, s.unit));
    s.walls.forEach(wl => drawWall(ctx, wl, s.selectedId, vz));
    s.objects.forEach(o => drawObject(ctx, o, s.selectedId, vz));
    
    const dr = drawingRef.current;
    if (dr.active && s.tool === 'room' && dr.start && s._mx != null) {
      const mx = (s._mx - vx) / vz;
      const my = (s._my - vy) / vz;
      drawTempRoom(ctx, dr.start, mx, my, vz);
    }
    if (dr.measPt && s._mx != null) {
      const mx2 = (s._mx - vx) / vz;
      const my2 = (s._my - vy) / vz;
      drawMeasureLine(ctx, dr.measPt, mx2, my2, vz);
    }
    ctx.restore();
  }, []);

  useEffect(() => {
    const loop = () => {
      const a = animRef.current;
      const damping = 0.18;
      const dx = a.targetX - a.currentX;
      const dy = a.targetY - a.currentY;
      const dz = a.targetZoom - a.currentZoom;

      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05 || Math.abs(dz) > 0.001 || a.needsRedraw) {
        a.currentX += dx * damping;
        a.currentY += dy * damping;
        a.currentZoom += dz * damping;
        redraw(a.currentX, a.currentY, a.currentZoom);
        a.needsRedraw = false;
      }
      a.raf = requestAnimationFrame(loop);
    };
    animRef.current.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current.raf);
  }, [redraw]);

  const wp = (e) => {
    const rect = cvRef.current.getBoundingClientRect();
    const s = stateRef.current;
    const a = animRef.current;
    return worldPos(e.clientX, e.clientY, rect, a.currentX, a.currentY, a.currentZoom, s.snapSize, s.snapOn);
  };

  const onMouseDown = (e) => {
    setCtxMenuPos(null);
    const s = stateRef.current;
    const a = animRef.current;
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      panRef.current = { active: true, startX: e.clientX - a.targetX, startY: e.clientY - a.targetY };
      cvRef.current.style.cursor = 'grabbing'; return;
    }
    if (e.button === 2) return;
    const p = wp(e);
    if (s.tool === 'select') {
      const h = hitTest(p.rx, p.ry, s.objects, s.rooms);
      if (h) {
        setSelectedId(h.id);
        dragRef.current = { active: true, obj: h, offX: p.rx - h.x, offY: p.ry - h.y };
        if (!s.rooms.find(r => r.id === h.id)) openSidebar('props');
      } else { setSelectedId(null); }
    } else if (s.tool === 'room') {
      if (!drawingRef.current.active) drawingRef.current = { ...drawingRef.current, active: true, start: { x: p.x, y: p.y } };
    } else if (s.tool === 'wall') {
      if (!drawingRef.current.wallStart) {
        drawingRef.current.wallStart = { x: p.x, y: p.y };
      } else {
        const ws = drawingRef.current.wallStart;
        addWall({ x1: ws.x, y1: ws.y, x2: p.x, y2: p.y, t: 10 });
        drawingRef.current.wallStart = { x: p.x, y: p.y };
      }
    }
  };

  const onMouseMove = (e) => {
    const rect = cvRef.current?.getBoundingClientRect();
    if (!rect) return;
    stateRef.current._mx = e.clientX - rect.left;
    stateRef.current._my = e.clientY - rect.top;
    const s = stateRef.current;
    const a = animRef.current;
    
    if (panRef.current.active) { 
      a.targetX = e.clientX - panRef.current.startX;
      a.targetY = e.clientY - panRef.current.startY;
      return; 
    }
    
    if (dragRef.current.active && dragRef.current.obj) {
      const p = wp(e);
      const obj = dragRef.current.obj;
      
      // EDGE PANNING
      const edge = 50, speed = 12 / a.currentZoom;
      if (e.clientX - rect.left < edge) a.targetX += speed;
      if (rect.right - e.clientX < edge) a.targetX -= speed;
      if (e.clientY - rect.top < edge) a.targetY += speed;
      if (rect.bottom - e.clientY < edge) a.targetY -= speed;

      const nx = s.snapOn ? Math.round((p.rx - dragRef.current.offX) / s.snapSize) * s.snapSize : p.rx - dragRef.current.offX;
      const ny = s.snapOn ? Math.round((p.ry - dragRef.current.offY) / s.snapSize) * s.snapSize : p.ry - dragRef.current.offY;
      if (s.rooms.find(r => r.id === obj.id)) updateRoom(obj.id, { x: nx, y: ny });
      else updateObject(obj.id, { x: nx, y: ny });
      return;
    }
    a.needsRedraw = true;
  };

  const onMouseUp = (e) => {
    cvRef.current.style.cursor = 'default';
    const a = animRef.current;
    if (panRef.current.active) { 
      panRef.current.active = false; 
      setPan(a.targetX, a.targetY);
      return; 
    }
    if (dragRef.current.active) { pushHistory(); dragRef.current = { active: false, obj: null, offX: 0, offY: 0 }; return; }
    const s = stateRef.current;
    if (s.tool === 'room' && drawingRef.current.active) {
      const p = wp(e);
      const st = drawingRef.current.start;
      const rx = Math.min(st.x, p.x), ry = Math.min(st.y, p.y);
      const rw = Math.abs(p.x - st.x), rh = Math.abs(p.y - st.y);
      if (rw > 25 && rh > 25) {
        const colors = ['#f0ece8', '#e8ecf0', '#f8f0e8', '#f0f0f8', '#f0f8e8', '#fef8ee', '#e8f0f8', '#f8e8f0'];
        const idx = useStore.getState().rooms.length;
        addRoom({ x: rx, y: ry, w: rw, h: rh, nm: 'Room ' + (idx + 1), color: colors[idx % colors.length] });
        notify('Room created', 'success');
      }
      drawingRef.current.active = false; drawingRef.current.start = null;
    }
  };

  useEffect(() => {
    const el = cvRef.current;
    if (!el) return;
    const handler = (e) => {
      e.preventDefault();
      const a = animRef.current;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const zd = e.deltaY > 0 ? 0.85 : 1.15;

      if (e.shiftKey) {
        // Horizontal Scroll
        a.targetX -= e.deltaY;
      } else {
        // Zoom-to-mouse
        const nextZoom = Math.max(0.15, Math.min(6, a.targetZoom * zd));
        const zoomRatio = nextZoom / a.targetZoom;
        a.targetX = mx - (mx - a.targetX) * zoomRatio;
        a.targetY = my - (my - a.targetY) * zoomRatio;
        a.targetZoom = nextZoom;
      }
      
      clearTimeout(a._syncTimer);
      a._syncTimer = setTimeout(() => {
        setPan(a.targetX, a.targetY);
        setZoom(a.targetZoom);
      }, 150);
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, [setPan, setZoom]);

  const moveView = useCallback((dx, dy) => {
    const a = animRef.current;
    a.targetX += dx;
    a.targetY += dy;
    clearTimeout(a._syncTimer);
    a._syncTimer = setTimeout(() => setPan(a.targetX, a.targetY), 200);
  }, [setPan]);

  const zoomView = useCallback((factor) => {
    const a = animRef.current;
    if (factor > 1) a.targetZoom = Math.min(6, a.targetZoom * factor);
    else a.targetZoom = Math.max(0.15, a.targetZoom * factor);
    clearTimeout(a._syncTimer);
    a._syncTimer = setTimeout(() => { setPan(a.targetX, a.targetY); setZoom(a.targetZoom); }, 200);
  }, [setPan, setZoom]);

  useEffect(() => {
    const handleKey = (e) => {
      if (document.activeElement.tagName === 'INPUT') return;
      const step = 80 / animRef.current.currentZoom;
      if (e.key === 'ArrowLeft')  moveView(-step, 0);
      if (e.key === 'ArrowRight') moveView(step, 0);
      if (e.key === 'ArrowUp')    moveView(0, -step);
      if (e.key === 'ArrowDown')  moveView(0, step);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [moveView]);

  const onContextMenu = (e) => {
    e.preventDefault();
    const s = stateRef.current;
    const p = wp(e);
    const h = hitTest(p.rx, p.ry, s.objects, s.rooms);
    if (h) { setSelectedId(h.id); setCtxMenuPos({ x: e.clientX, y: e.clientY }); }
  };

  const onDrop = (e) => {
    e.preventDefault();
    const nm = e.dataTransfer.getData('item');
    if (!nm) return;
    const f = findFurniture(nm) || OPENINGS.find(o => o.n === nm);
    if (!f) return;
    const rect = cvRef.current.getBoundingClientRect();
    const a = animRef.current;
    const wx = (e.clientX - rect.left - a.currentX) / a.currentZoom;
    const wy = (e.clientY - rect.top - a.currentY) / a.currentZoom;
    pushHistory();
    addObject({ type: 'furn', nm: f.n, n: f.n, i: f.i || '', x: wx - f.w / 2, y: wy - f.h / 2, w: f.w, h: f.h, c: f.c, s: f.s || 'rect', rot: 0, op: f.op || 1, h3: f.h3 || 60 });
    notify('Placed ' + f.n, 'success');
  };

  const onDblClick = (e) => {
    const s = stateRef.current;
    const p = wp(e);
    const h = hitTest(p.rx, p.ry, s.objects, s.rooms);
    if (h) {
      const nn = prompt('Rename:', h.nm || h.n || '');
      if (nn) {
        if (s.rooms.find(r => r.id === h.id)) updateRoom(h.id, { nm: nn });
        else updateObject(h.id, { nm: nn, n: nn });
      }
    }
  };

  const resize = useCallback(() => {
    const { w, h } = getSize();
    if (cvRef.current) { cvRef.current.width = w; cvRef.current.height = h; }
    if (gcvRef.current) { gcvRef.current.width = w; gcvRef.current.height = h; }
    animRef.current.needsRedraw = true;
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(resize);
    if (containerRef.current) ro.observe(containerRef.current);
    resize();
    return () => ro.disconnect();
  }, [resize]);

  useEffect(() => {
    onFitScreen.current = () => {
      const { w, h } = getSize();
      const s = useStore.getState();
      const r = fitToScreen(s.rooms, s.objects, w, h);
      const a = animRef.current;
      a.targetX = r.panX; a.targetY = r.panY; a.targetZoom = r.zoom;
      setZoom(r.zoom); setPan(r.panX, r.panY);
    };
  }, []);

  const cursorMap = { select: 'default', wall: 'crosshair', room: 'crosshair' };

  return (
    <div ref={containerRef} style={{ position: 'absolute', inset: 0, background: darkMode ? '#1a1c24' : '#eef0f5', display: view === '2d' ? 'block' : 'none' }}>
      <canvas ref={gcvRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <canvas ref={cvRef}
        data-thumbnail="2d"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', cursor: cursorMap[tool] || 'default' }}
        onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
        onContextMenu={onContextMenu}
        onDragOver={e => e.preventDefault()} onDrop={onDrop} onDoubleClick={onDblClick}
      />
      {ctxMenuPos && <ContextMenu pos={ctxMenuPos} onClose={() => setCtxMenuPos(null)} />}
      
      {/* Floating Manipulation Toolbar (Only shown when object selected) */}
      {selectedId && !rooms.find(r => r.id === selectedId) && (
        <div style={{
          position: 'absolute', bottom: '38px', left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '6px 12px', background: 'var(--surface)',
          backdropFilter: 'blur(12px)', borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)', border: '1px solid var(--border)',
          zIndex: 110, whiteSpace: 'nowrap'
        }}>
          <span style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 'bold', padding: '0 4px', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {objects.find(o => o.id === selectedId)?.nm || 'Object'}
          </span>
          <div style={{ display: 'flex', gap: '3px' }}>
            {[
              { i: '←', dx: -10, dy: 0 }, { i: '↑', dx: 0, dy: -10 }, { i: '↓', dx: 0, dy: 10 }, { i: '→', dx: 10, dy: 0 }
            ].map(b => (
              <NavBtn key={b.i} icon={b.i} onClick={() => {
                const o = objects.find(obj => obj.id === selectedId); if (!o) return;
                pushHistory(); updateObject(selectedId, { x: o.x + b.dx, y: o.y + b.dy });
              }} />
            ))}
          </div>
          <div style={{ width: 1, height: 18, background: 'var(--border)', margin: '0 4px' }} />
          <div style={{ display: 'flex', gap: '3px' }}>
            {[['↺', -15], ['↻', 15], ['⟳', 90]].map(([i, deg]) => (
              <NavBtn key={i} icon={i} onClick={() => {
                const o = objects.find(obj => obj.id === selectedId); if (!o) return;
                pushHistory(); updateObject(selectedId, { rot: ((o.rot || 0) + deg) % 360 });
              }} />
            ))}
          </div>
          <div style={{ width: 1, height: 18, background: 'var(--border)', margin: '0 4px' }} />
          <div style={{ display: 'flex', gap: '3px' }}>
            <button onClick={() => {
              const o = objects.find(obj => obj.id === selectedId); if (!o) return;
              pushHistory(); addObject({ ...o, x: o.x + 20, y: o.y + 20, id: undefined });
              notify('Duplicated', 'success');
            }} style={{ height: 28, padding: '0 8px', borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 10, color: 'var(--green)', background: 'var(--surface2)', fontWeight: 600 }}>Dup</button>
            <button onClick={() => {
              useStore.getState().deleteObject(selectedId); notify('Deleted');
            }} style={{ height: 28, padding: '0 8px', borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 10, color: 'var(--red)', background: 'var(--surface2)', fontWeight: 600 }}>Del</button>
          </div>
        </div>
      )}
    </div>
  );
}

function NavBtn({ icon, onClick }) {
  return (
    <button 
      onClick={e => { e.stopPropagation(); onClick(); }}
      style={{
        width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer',
        fontSize: icon === '⊙' ? '16px' : '13px', color: 'var(--text)', transition: 'all 0.2s',
        fontFamily: 'inherit'
      }}
      onMouseOver={e => e.currentTarget.style.background = 'var(--surface3)'}
      onMouseOut={e => e.currentTarget.style.background = 'var(--surface2)'}
    >
      {icon}
    </button>
  );
}