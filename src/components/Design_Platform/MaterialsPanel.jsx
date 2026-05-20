import useStore from '../store/useStore';

const FLOOR_MATS = [
  { nm: 'Hardwood',   c: '#c8a882', tex: 'Hardwood',   icon: '🪵', desc: 'Oak wood planks' },
  { nm: 'Light Wood', c: '#e8d8b8', tex: 'Light Wood',  icon: '🌳', desc: 'Ash / pine' },
  { nm: 'Marble',     c: '#f0ece8', tex: 'Marble',      icon: '⬜', desc: 'White marble' },
  { nm: 'Tile',       c: '#d8d8d8', tex: 'Tile',        icon: '⬛', desc: 'Ceramic tiles' },
  { nm: 'Carpet',     c: '#b8a8c8', tex: 'Carpet',      icon: '🟪', desc: 'Plush carpet' },
  { nm: 'Concrete',   c: '#b0b0b0', tex: 'Concrete',    icon: '🔲', desc: 'Raw concrete' },
  { nm: 'Parquet',    c: '#c09040', tex: 'Parquet',     icon: '🟧', desc: 'Herringbone' },
  { nm: 'Vinyl',      c: '#d0c8bc', tex: 'Vinyl',       icon: '🟫', desc: 'Vinyl plank' },
  { nm: 'Terrazzo',   c: '#e8e0d8', tex: null,          icon: '🔶', desc: 'Terrazzo' },
  { nm: 'Bamboo',     c: '#d4c080', tex: null,          icon: '🟩', desc: 'Bamboo' },
  { nm: 'Slate',      c: '#787878', tex: 'Concrete',    icon: '⬛', desc: 'Dark slate' },
  { nm: 'Limestone',  c: '#e0d8c8', tex: null,          icon: '🔳', desc: 'Limestone' },
];

const WALL_MATS = [
  { nm: 'White',        c: '#ffffff', icon: '⬜' },
  { nm: 'Cream',        c: '#f5f0e8', icon: '🟡' },
  { nm: 'Light Gray',   c: '#e8eae8', icon: '⬜' },
  { nm: 'Sky Blue',     c: '#dce8f0', icon: '🔵' },
  { nm: 'Sage Green',   c: '#d8e8d8', icon: '🟢' },
  { nm: 'Blush Pink',   c: '#f0e0e0', icon: '🌸' },
  { nm: 'Warm Beige',   c: '#f0e8d0', icon: '🟤' },
  { nm: 'Lilac',        c: '#e0d8f0', icon: '🟣' },
  { nm: 'Charcoal',     c: '#3a3a3a', icon: '⬛' },
  { nm: 'Navy',         c: '#1e3050', icon: '🔷' },
  { nm: 'Forest',       c: '#2a4a30', icon: '🌲' },
  { nm: 'Terracotta',   c: '#c05030', icon: '🟥' },
];

export default function MaterialsPanel() {
  const { selectedId, rooms, updateRoom, wallH, setWallH, notify } = useStore();

  const selRoom = selectedId ? rooms.find(r => r.id === selectedId) : null;
  const targetRoom = selRoom || rooms[0];

  const applyFloor = (mat) => {
    if (!targetRoom) { notify('Select or draw a room first', 'warn'); return; }
    updateRoom(targetRoom.id, { color: mat.c, floorTex: mat.tex, floorMat: mat.nm });
    notify('Floor: ' + mat.nm, 'success');
  };

  const applyWallColor = (c, nm) => {
    if (!targetRoom) { notify('Select or draw a room first', 'warn'); return; }
    updateRoom(targetRoom.id, { wallColor: c });
    notify('Wall color: ' + (nm || c), 'success');
  };

  const sec = (title, subtitle, children) => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 2 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 6 }}>{subtitle}</div>}
      {children}
    </div>
  );

  const currentFloor = targetRoom?.floorMat;
  const currentWallColor = targetRoom?.wallColor;

  return (
    <div style={{ padding: 9 }}>

      {/* Active room indicator */}
      {targetRoom ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 8px', background: 'rgba(79,138,255,0.08)', border: '1px solid rgba(79,138,255,0.2)', borderRadius: 6, marginBottom: 10, fontSize: 11 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: targetRoom.color || '#f0ece8', flexShrink: 0 }} />
          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{targetRoom.nm || 'Room'}</span>
          <span style={{ color: 'var(--text3)', fontSize: 10 }}>— editing</span>
        </div>
      ) : (
        <div style={{ padding: '8px', color: 'var(--text3)', fontSize: 11, marginBottom: 8 }}>Draw or select a room first</div>
      )}

      {/* FLOOR TEXTURES */}
      {sec('Floor Material', 'Visible in both 2D and 3D view',
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 5 }}>
          {FLOOR_MATS.map(m => {
            const isActive = currentFloor === m.nm;
            return (
              <div
                key={m.nm}
                onClick={() => applyFloor(m)}
                title={m.desc}
                style={{
                  borderRadius: 7, cursor: 'pointer', overflow: 'hidden',
                  border: `2px solid ${isActive ? 'var(--accent)' : 'transparent'}`,
                  transition: 'all .15s', boxShadow: isActive ? '0 0 0 1px var(--accent)' : 'none',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.borderColor = 'var(--text3)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.borderColor = 'transparent'; }}
              >
                {/* Texture preview tile */}
                <div style={{
                  height: 40, background: m.c,
                  backgroundImage: m.nm === 'Hardwood' || m.nm === 'Light Wood'
                    ? `repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(100,60,20,0.1) 10px, rgba(100,60,20,0.1) 11px), repeating-linear-gradient(0deg, transparent, transparent 12px, rgba(100,60,20,0.06) 12px, rgba(100,60,20,0.06) 13px)`
                    : m.nm === 'Tile' || m.nm === 'Vinyl'
                    ? `repeating-linear-gradient(0deg, transparent, transparent 10px, rgba(0,0,0,0.12) 10px, rgba(0,0,0,0.12) 11px), repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(0,0,0,0.12) 10px, rgba(0,0,0,0.12) 11px)`
                    : m.nm === 'Parquet'
                    ? `repeating-linear-gradient(45deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 1px, transparent 1px, transparent 8px)`
                    : m.nm === 'Marble'
                    ? `repeating-linear-gradient(135deg, rgba(150,130,120,0.12) 0px, rgba(150,130,120,0.12) 1px, transparent 1px, transparent 16px)`
                    : m.nm === 'Carpet'
                    ? `radial-gradient(circle at 3px 3px, rgba(255,255,255,0.15) 1px, transparent 1px)`
                    : m.nm === 'Concrete' || m.nm === 'Slate'
                    ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Ccircle cx='1' cy='1' r='0.5' fill='rgba(0,0,0,0.08)'/%3E%3C/svg%3E")`
                    : 'none',
                  backgroundSize: m.nm === 'Carpet' ? '6px 6px' : m.nm === 'Parquet' ? '16px 16px' : 'auto',
                  display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                }} />
                <div style={{
                  padding: '3px 4px', background: 'var(--surface2)', borderTop: '1px solid var(--border)',
                  fontSize: 9, fontWeight: 600, color: isActive ? 'var(--accent)' : 'var(--text2)',
                  textAlign: 'center', lineHeight: 1.3,
                }}>
                  <div>{m.icon} {m.nm}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Custom floor color */}
      {sec('Custom Floor Color', null,
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input
            type="color"
            defaultValue={targetRoom?.color || '#c8a882'}
            key={targetRoom?.id + '_floor'}
            onChange={e => targetRoom && updateRoom(targetRoom.id, { color: e.target.value, floorMat: 'Custom', floorTex: null })}
            style={{ width: 38, height: 30, borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer', background: 'none', padding: 2 }}
          />
          <span style={{ fontSize: 10, color: 'var(--text3)' }}>Pick any floor color</span>
        </div>
      )}

      <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />

      {/* WALL COLORS */}
      {sec('Wall Color', 'Applied to interior walls in 3D',
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 4 }}>
          {WALL_MATS.map(m => {
            const isActive = currentWallColor === m.c;
            return (
              <div
                key={m.c}
                onClick={() => applyWallColor(m.c, m.nm)}
                title={m.nm}
                style={{
                  height: 34, borderRadius: 5, background: m.c, cursor: 'pointer',
                  border: `2px solid ${isActive ? 'var(--accent)' : 'transparent'}`,
                  transition: 'all .15s', display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                  paddingBottom: 2, fontSize: 8, fontWeight: 600,
                  color: m.c === '#ffffff' || m.c === '#f5f0e8' || m.c.startsWith('#e') || m.c.startsWith('#d') || m.c.startsWith('#f')
                    ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.7)',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.borderColor = 'var(--text2)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.borderColor = 'transparent'; }}
              >{m.nm.split(' ')[0]}</div>
            );
          })}
        </div>
      )}

      {/* Custom wall color */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <input
          type="color"
          defaultValue={targetRoom?.wallColor || '#f2efe8'}
          key={targetRoom?.id + '_wall'}
          onChange={e => applyWallColor(e.target.value)}
          style={{ width: 38, height: 30, borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer', background: 'none', padding: 2 }}
        />
        <span style={{ fontSize: 10, color: 'var(--text3)' }}>Pick any wall color</span>
      </div>

      <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />

      {/* APPLY TO ALL ROOMS */}
      {sec('Apply to All Rooms', null,
        <div style={{ display: 'flex', gap: 5 }}>
          <button
            onClick={() => {
              rooms.forEach(r => updateRoom(r.id, { color: targetRoom?.color || '#c8a882', floorTex: targetRoom?.floorTex, floorMat: targetRoom?.floorMat }));
              notify('Floor applied to all rooms', 'success');
            }}
            style={{ flex: 1, height: 26, borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 10, background: 'var(--surface2)', color: 'var(--text2)', fontFamily: 'inherit' }}
          >All Floors</button>
          <button
            onClick={() => {
              rooms.forEach(r => updateRoom(r.id, { wallColor: targetRoom?.wallColor || '#f2efe8' }));
              notify('Wall color applied to all rooms', 'success');
            }}
            style={{ flex: 1, height: 26, borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer', fontSize: 10, background: 'var(--surface2)', color: 'var(--text2)', fontFamily: 'inherit' }}
          >All Walls</button>
        </div>
      )}

      {/* Wall Height */}
      {sec('Wall Height', null,
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="range" min="180" max="380" value={wallH} onChange={e => setWallH(+e.target.value)}
            style={{ flex: 1, accentColor: 'var(--accent)' }} />
          <span style={{ fontSize: 11, color: 'var(--text2)', minWidth: 40 }}>{wallH}cm</span>
        </div>
      )}
    </div>
  );
}
