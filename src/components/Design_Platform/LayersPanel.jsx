import useStore from '../store/useStore';

export default function LayersPanel() {
  const { rooms, objects, selectedId, setSelectedId, deleteObject, deleteRoom, openSidebar } = useStore();
  const all = [
    ...rooms.map(r => ({ ...r, _type: 'room' })),
    ...objects.map(o => ({ ...o, _type: 'obj' })),
  ];
  if (!all.length) return <div style={{ padding: 12, color: 'var(--text3)', fontSize: 11 }}>No objects yet</div>;
  return (
    <div style={{ padding: 9, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {all.map(item => (
        <div key={item.id} onClick={() => { setSelectedId(item.id); openSidebar('props'); }}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '5px 7px', background: 'var(--surface2)', border: '1px solid ' + (selectedId === item.id ? 'var(--accent)' : 'var(--border)'), borderRadius: 6, cursor: 'pointer', transition: 'all .15s', fontSize: 11 }}>
          <div style={{ width: 30, height: 30, background: 'var(--surface3)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13 }}>
            {item._type === 'room' ? '🏠' : '📦'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.nm || item.n || 'Object'}</div>
            <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 1 }}>{item._type} · {Math.round(item.w / 20 * 10) / 10}×{Math.round(item.h / 20 * 10) / 10}m</div>
          </div>
          <button onClick={e => {
            e.stopPropagation();
            if (item._type === 'room') deleteRoom(item.id);
            else deleteObject(item.id);
          }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--red)', fontSize: 12 }}>×</button>
        </div>
      ))}
    </div>
  );
}
