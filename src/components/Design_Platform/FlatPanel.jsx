import useStore from '../store/useStore';

export default function FlatPanel() {
  const { rooms, objects, measureOn, setMeasureOn, updateRoom, notify, pushHistory } = useStore();
  const totalArea = rooms.reduce((a, r) => a + r.w * r.h, 0) / 400;
  const allX = rooms.map(r => r.x); const allY = rooms.map(r => r.y);
  const minX = allX.length ? Math.min(...allX) : 0; const minY = allY.length ? Math.min(...allY) : 0;
  const maxX = rooms.length ? Math.max(...rooms.map(r => r.x + r.w)) : 0;
  const maxY = rooms.length ? Math.max(...rooms.map(r => r.y + r.h)) : 0;
  const flatW = ((maxX - minX) / 20).toFixed(1), flatH = ((maxY - minY) / 20).toFixed(1);

  const resizeFlat = () => {
    const wEl = document.getElementById('fi-w'); const hEl = document.getElementById('fi-h');
    const nw = parseFloat(wEl?.value) * 20; const nh = parseFloat(hEl?.value) * 20;
    if (!nw || !nh || nw < 60 || nh < 60) { notify('Invalid dimensions', 'info'); return; }
    if (!rooms.length) { notify('No rooms', 'info'); return; }
    const curW = maxX - minX; const curH = maxY - minY;
    const sx = nw / curW; const sy = nh / curH;
    pushHistory();
    rooms.forEach(r => updateRoom(r.id, { x: minX + (r.x - minX) * sx, y: minY + (r.y - minY) * sy, w: r.w * sx, h: r.h * sy }));
    notify('Flat resized', 'success');
  };

  return (
    <div style={{ padding: 9 }}>
      <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 9px', marginBottom: 7 }}>
        {[['Width', flatW + ' m'], ['Depth', flatH + ' m'], ['Area', totalArea.toFixed(1) + ' m²'], ['Rooms', rooms.length], ['Furniture', objects.length]].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text2)', marginBottom: 2 }}>
            {k} <span style={{ fontWeight: 600, color: 'var(--text)' }}>{v}</span>
          </div>
        ))}
      </div>
      <button onClick={() => setMeasureOn(!measureOn)} style={{ width: '100%', height: 25, borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--surface2)', color: 'var(--text2)', fontSize: 10, fontFamily: 'inherit', marginBottom: 10 }}>
        Toggle Labels ({measureOn ? 'On' : 'Off'})
      </button>

      <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Resize Flat</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
        <label style={{ fontSize: 10, color: 'var(--text2)', minWidth: 50 }}>Width (m)</label>
        <input id="fi-w" type="number" defaultValue={flatW} min="3" max="100" step="0.5"
          style={{ height: 25, flex: 1, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--text)', fontSize: 11, textAlign: 'center', outline: 'none', fontFamily: 'inherit' }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
        <label style={{ fontSize: 10, color: 'var(--text2)', minWidth: 50 }}>Depth (m)</label>
        <input id="fi-h" type="number" defaultValue={flatH} min="3" max="100" step="0.5"
          style={{ height: 25, flex: 1, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--text)', fontSize: 11, textAlign: 'center', outline: 'none', fontFamily: 'inherit' }} />
      </div>
      <button onClick={resizeFlat} style={{ width: '100%', height: 26, borderRadius: 5, border: 'none', cursor: 'pointer', background: 'var(--green)', color: '#0d0e13', fontSize: 10, fontWeight: 600, fontFamily: 'inherit', marginBottom: 10 }}>Apply Resize</button>

      <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Room Colors</div>
      {rooms.map(r => (
        <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: r.color || '#f0ece8', border: '1px solid rgba(0,0,0,.2)', flexShrink: 0 }} />
          <span style={{ fontSize: 10, flex: 1, color: 'var(--text2)' }}>{r.nm || 'Room'}</span>
          <input type="color" defaultValue={r.color || '#f0ece8'} key={r.id + 'col'}
            onChange={e => updateRoom(r.id, { color: e.target.value })}
            style={{ width: 28, height: 20, borderRadius: 3, border: '1px solid var(--border)', cursor: 'pointer', padding: 1 }} />
        </div>
      ))}
    </div>
  );
}
