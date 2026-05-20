import useStore from '../store/useStore';

export default function PropertiesPanel() {
  const { selectedId, rooms, objects, updateObject, updateRoom, pushHistory } = useStore();

  const sel = (() => {
    if (!selectedId) return null;
    return objects.find(o => o.id === selectedId) || rooms.find(r => r.id === selectedId);
  })();
  const isRoom = sel && rooms.find(r => r.id === sel.id);

  if (!sel) return (
    <div style={{ padding: 12, color: 'var(--text3)', textAlign: 'center', fontSize: 11, marginTop: 18 }}>
      Select an object<br />to edit properties
    </div>
  );

  const update = (k, v) => {
    if (isRoom) updateRoom(sel.id, { [k]: v });
    else updateObject(sel.id, { [k]: v });
  };

  const inp = (label, key, type = 'text', extra = {}) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5, gap: 7 }}>
      <label style={{ fontSize: 11, color: 'var(--text2)' }}>{label}</label>
      <input type={type} defaultValue={type === 'number' ? Math.round(sel[key]) : sel[key] || ''}
        key={sel.id + key}
        onChange={e => { pushHistory(); update(key, type === 'number' ? +e.target.value : e.target.value); }}
        style={{ height: 24, width: 68, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--text)', fontSize: 11, textAlign: 'center', outline: 'none', fontFamily: 'inherit', ...extra }}
      />
    </div>
  );

  const range = (label, key, min, max, step = 1, fmt = v => v) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
      <label style={{ fontSize: 11, color: 'var(--text2)', minWidth: 50 }}>{label}</label>
      <input type="range" min={min} max={max} step={step} defaultValue={sel[key] || 0}
        key={sel.id + key}
        onChange={e => update(key, +e.target.value)}
        style={{ flex: 1, accentColor: 'var(--accent)' }} />
      <span style={{ fontSize: 11, color: 'var(--text2)', minWidth: 30, textAlign: 'right' }}>{fmt(sel[key] || 0)}</span>
    </div>
  );

  const sec = (title, children) => (
    <div style={{ marginBottom: 11 }}>
      <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>{title}</div>
      {children}
    </div>
  );

  const btn = (label, onClick, danger) => (
    <button onClick={onClick} style={{
      flex: 1, height: 26, borderRadius: 5, border: danger ? '1px solid rgba(255,107,107,.2)' : '1px solid var(--border)',
      cursor: 'pointer', fontSize: 10, fontWeight: 500, fontFamily: 'inherit',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, transition: 'all .15s',
      background: danger ? 'rgba(255,107,107,.1)' : 'var(--surface2)',
      color: danger ? 'var(--red)' : 'var(--text2)',
    }}>{label}</button>
  );

  return (
    <div style={{ padding: 9 }}>
      {sec('Name',
        <input type="text" defaultValue={sel.nm || sel.n || ''} key={sel.id + 'nm'}
          onChange={e => { update('nm', e.target.value); update('n', e.target.value); }}
          style={{ width: '100%', height: 26, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 5, padding: '0 7px', color: 'var(--text)', fontSize: 11, outline: 'none', boxSizing: 'border-box' }} />
      )}
      {sec('Position',
        <>
          {inp('X', 'x', 'number')}
          {inp('Y', 'y', 'number')}
        </>
      )}
      {sec('Size',
        <>
          {inp('W (cm)', 'w', 'number')}
          {inp('H (cm)', 'h', 'number')}
        </>
      )}
      {!isRoom && sec('Rotation',
        range('', 'rot', 0, 360, 1, v => v + '°')
      )}
      {!isRoom && sec('Opacity',
        range('', 'op', 0.1, 1, 0.05, v => Math.round(v * 100) + '%')
      )}
      {sec('Color',
        <input type="color" defaultValue={sel.c || sel.color || '#888888'} key={sel.id + 'color'}
          onChange={e => { update('c', e.target.value); update('color', e.target.value); }}
          style={{ width: '100%', height: 25, borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer', background: 'none', padding: 1 }} />
      )}
      <div style={{ display: 'flex', gap: 5, marginTop: 3 }}>
        {btn('Rot 90', () => { pushHistory(); update('rot', ((sel.rot || 0) + 90) % 360); })}
        {btn('Duplicate', () => {
          pushHistory();
          const copy = { ...sel, x: sel.x + 30, y: sel.y + 30 };
          if (isRoom) useStore.getState().addRoom(copy);
          else useStore.getState().addObject(copy);
          useStore.getState().notify('Duplicated', 'success');
        })}
      </div>
      {!isRoom && (
        <div style={{ display: 'flex', gap: 5, marginTop: 4 }}>
          {btn('Snap to Wall', () => {
            const room = useStore.getState().rooms.find(r => sel.x >= r.x && sel.y >= r.y && sel.x + sel.w <= r.x + r.w && sel.y + sel.h <= r.y + r.h);
            if (!room) { useStore.getState().notify('Place item inside a room first', 'info'); return; }
            pushHistory();
            const dN = Math.abs(sel.y - room.y), dS = Math.abs((sel.y + sel.h) - (room.y + room.h));
            const dW = Math.abs(sel.x - room.x), dE = Math.abs((sel.x + sel.w) - (room.x + room.w));
            const mn = Math.min(dN, dS, dW, dE);
            if (mn === dN) update('y', room.y + 10);
            else if (mn === dS) update('y', room.y + room.h - sel.h - 10);
            else if (mn === dW) update('x', room.x + 10);
            else update('x', room.x + room.w - sel.w - 10);
            useStore.getState().notify('Snapped to wall');
          })}
          {btn('Center', () => {
            const room = useStore.getState().rooms.find(r => sel.x >= r.x - sel.w && sel.y >= r.y - sel.h && sel.x <= r.x + r.w && sel.y <= r.y + r.h);
            if (!room) { useStore.getState().notify('Place near a room first', 'info'); return; }
            pushHistory();
            update('x', room.x + (room.w - sel.w) / 2);
            update('y', room.y + (room.h - sel.h) / 2);
            useStore.getState().notify('Centered in room');
          })}
        </div>
      )}
      <button onClick={() => {
        if (isRoom) useStore.getState().deleteRoom(sel.id);
        else useStore.getState().deleteObject(sel.id);
        useStore.getState().notify('Deleted');
      }} style={{ width: '100%', height: 26, borderRadius: 5, marginTop: 5, border: '1px solid rgba(255,107,107,.2)', cursor: 'pointer', background: 'rgba(255,107,107,.1)', color: 'var(--red)', fontSize: 10, fontWeight: 500, fontFamily: 'inherit' }}>
        Delete
      </button>
    </div>
  );
}
