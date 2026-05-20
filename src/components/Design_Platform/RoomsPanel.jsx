import useStore from '../store/useStore';
import { cmToDisp, cm2ToDisp } from '../utils/objectTransform';

export default function RoomsPanel() {
  const { rooms, objects, selectedId, setSelectedId, unit, openSidebar, notify, updateRoom } = useStore();

  const totalArea = rooms.reduce((a, r) => a + r.w * r.h, 0) / 400;

  const focusRoom = (r) => {
    setSelectedId(r.id);
    const { zoom, panX, panY } = useStore.getState();
    notify('Focused: ' + (r.nm || 'room'));
  };

  if (!rooms.length) return (
    <div style={{ padding: 12, color: 'var(--text3)', fontSize: 11, textAlign: 'center', marginTop: 16 }}>
      No rooms yet.<br /><br />
      <button onClick={() => { useStore.getState().setTool('room'); useStore.getState().closeSidebar(); }}
        style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 5, padding: '5px 12px', cursor: 'pointer', fontSize: 10 }}>
        Draw Room
      </button>
    </div>
  );

  return (
    <div style={{ padding: 9 }}>
      <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 9px', marginBottom: 7 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>Whole Flat</div>
        {[['Rooms', rooms.length], ['Area', totalArea.toFixed(1) + ' m²'], ['Furniture', objects.length]].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text2)', marginBottom: 2 }}>
            {k} <span style={{ fontWeight: 600, color: 'var(--text)' }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Rooms</div>
      {rooms.map((r, i) => {
        const rw = (r.w / 20).toFixed(1), rh = (r.h / 20).toFixed(1);
        const area = (r.w * r.h / 400).toFixed(1);
        const furn = objects.filter(o => o.x >= r.x && o.y >= r.y && o.x + o.w <= r.x + r.w && o.y + o.h <= r.y + r.h);
        const sel = selectedId === r.id;
        return (
          <div key={r.id} onClick={() => setSelectedId(r.id)}
            style={{ borderRadius: 7, border: '1px solid ' + (sel ? 'var(--accent)' : 'var(--border)'), padding: '7px 9px', cursor: 'pointer', transition: 'all .15s', marginBottom: 4, background: sel ? 'rgba(79,138,255,.08)' : 'var(--surface2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: r.color || '#f0ece8', border: '1px solid rgba(0,0,0,.2)', flexShrink: 0 }} />
              <div style={{ fontSize: 11, fontWeight: 600, flex: 1, color: 'var(--text)' }}>{r.nm || 'Room ' + (i + 1)}</div>
              <div style={{ fontSize: 9, color: 'var(--text3)' }}>{area} m²</div>
            </div>
            <div style={{ fontSize: 9, color: 'var(--text3)' }}>{rw}×{rh} m · {furn.length} items</div>
            <div style={{ display: 'flex', gap: 3, marginTop: 4 }}>
              {['Focus', 'Measure', 'Edit'].map(action => (
                <button key={action} onClick={e => {
                  e.stopPropagation();
                  if (action === 'Measure') notify(r.nm + ': ' + rw + 'm × ' + rh + 'm = ' + area + ' m²', 'info');
                  else if (action === 'Focus') focusRoom(r);
                  else openSidebar('props');
                }} style={{ flex: 1, height: 20, borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: 9, fontWeight: 500, fontFamily: 'inherit', background: 'var(--surface3)', color: 'var(--text2)', transition: 'all .15s' }}>{action}</button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
