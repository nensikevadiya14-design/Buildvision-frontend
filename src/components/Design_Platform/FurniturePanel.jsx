import { useState } from 'react';
import useStore from '../store/useStore';
import { FURN, OPENINGS, findFurniture, getCost } from '../data/furniture';
import { placeInRoom } from '../utils/dragDropSystem';

function FurnCard({ f, onPlace }) {
  const cost = getCost(f.n);
  const lo = cost[0] >= 1000 ? '₹' + (cost[0] / 1000).toFixed(0) + 'k' : '₹' + cost[0];
  const hi = cost[1] >= 1000 ? '₹' + (cost[1] / 1000).toFixed(0) + 'k' : '₹' + cost[1];
  return (
    <div draggable
      onDragStart={e => e.dataTransfer.setData('item', f.n)}
      onClick={() => onPlace(f.n)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px',
        background: 'var(--surface2)', border: '1px solid var(--border)',
        borderRadius: 8, cursor: 'pointer', transition: 'all .15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'rgba(79,138,255,.06)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface2)'; }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 6, flexShrink: 0,
        background: f.c || '#e8e0d8', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18,
      }}>
        {furnEmoji(f.i)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.n}</div>
        <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 1 }}>{f.w}×{f.h} cm</div>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--green)', marginTop: 2 }}>{lo}–{hi}</div>
      </div>
      <button onClick={e => { e.stopPropagation(); onPlace(f.n); }} style={{
        width: 24, height: 24, borderRadius: 5, border: 'none',
        background: 'var(--accent)', color: '#fff', fontSize: 16, fontWeight: 300,
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, lineHeight: 1,
      }}>+</button>
    </div>
  );
}

function furnEmoji(type) {
  const map = { sofa: '🛋️', bed: '🛏️', chair: '🪑', table: '🪵', tv: '📺', book: '📚', lamp: '💡', plant: '🌿', fire: '🔥', rug: '🪆', wardrobe: '🚪', dresser: '🗄️', desk: '🖥️', counter: '🍳', fridge: '🧊', oven: '♨️', sink: '🚿', bath: '🛁', shower: '🚿', toilet: '🚽', fan: '💨', pool: '🏊', tree: '🌳', door: '🚪', window: '🪟' };
  return map[type] || '📦';
}

export default function FurniturePanel() {
  const [activeCat, setActiveCat] = useState(Object.keys(FURN)[0]);
  const [search, setSearch] = useState('');
  const { rooms, objects, addObject, pushHistory, notify, selectedId } = useStore();

  const placeItem = (nm) => {
    const f = findFurniture(nm) || OPENINGS.find(o => o.n === nm);
    if (!f) return;
    pushHistory();
    const { x, y, room } = placeInRoom(f, rooms, objects, selectedId);
    addObject({ type: 'furn', nm: f.n, n: f.n, i: f.i || '', x, y, w: f.w, h: f.h, c: f.c, s: f.s || 'rect', rot: 0, op: f.op || 1, h3: f.h3 || 60 });
    notify('Placed: ' + f.n + (room ? ' in ' + (room.nm || 'room') : ''), 'success');
  };

  const allFurn = Object.values(FURN).flat();
  const items = search
    ? allFurn.filter(f => f.n.toLowerCase().includes(search.toLowerCase()))
    : (FURN[activeCat] || []);

  const cats = Object.keys(FURN);

  return (
    <div style={{ padding: 9, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ position: 'relative', marginBottom: 0 }}>
        <span style={{ position: 'absolute', left: 7, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 10 }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search furniture..."
          style={{ width: '100%', height: 29, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '0 8px 0 26px', color: 'var(--text)', fontSize: 11, outline: 'none', boxSizing: 'border-box' }} />
      </div>
      {!search && (
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
          {cats.map(c => (
            <div key={c} onClick={() => setActiveCat(c)} style={{
              flex: 1, padding: '6px 4px', textAlign: 'center', fontSize: 9, fontWeight: 500,
              cursor: 'pointer', borderBottom: '2px solid ' + (activeCat === c ? 'var(--accent)' : 'transparent'),
              color: activeCat === c ? 'var(--accent)' : 'var(--text2)', transition: 'all .15s', whiteSpace: 'nowrap',
            }}>{c.split(' ')[0]}</div>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {items.map(f => <FurnCard key={f.n} f={f} onPlace={placeItem} />)}
      </div>
    </div>
  );
}