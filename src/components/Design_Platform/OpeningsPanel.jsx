import useStore from '../store/useStore';
import { OPENINGS } from '../data/furniture';
import { placeInRoom } from '../utils/dragDropSystem';

export default function OpeningsPanel() {
  const { rooms, objects, addObject, pushHistory, notify } = useStore();

  const placeItem = (nm) => {
    const f = OPENINGS.find(o => o.n === nm);
    if (!f) return;
    pushHistory();
    const { x, y } = placeInRoom(f, rooms, objects, useStore.getState().selectedId);
    addObject({ type: 'furn', nm: f.n, n: f.n, i: f.i || '', x, y, w: f.w, h: f.h, c: f.c, s: f.s || 'rect', rot: 0, op: 1, h3: 60 });
    notify('Placed: ' + f.n, 'success');
  };

  return (
    <div style={{ padding: 9, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {OPENINGS.map(f => (
        <div key={f.n} draggable onDragStart={e => e.dataTransfer.setData('item', f.n)}
          onClick={() => placeItem(f.n)}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '5px 7px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', transition: 'all .15s', fontSize: 11 }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <div style={{ width: 30, height: 30, background: 'var(--surface3)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>
            {f.i === 'door' ? '🚪' : '🪟'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.n}</div>
            <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 1 }}>{f.w}×{f.h} cm</div>
          </div>
        </div>
      ))}
    </div>
  );
}