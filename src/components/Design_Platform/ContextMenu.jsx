import useStore from '../store/useStore';

export default function ContextMenu({ pos, onClose }) {
  const { selectedId, rooms, objects, updateObject, updateRoom, deleteObject, deleteRoom, addObject, addRoom, pushHistory, notify } = useStore();

  const getSel = () => {
    if (!selectedId) return null;
    return objects.find(o => o.id === selectedId) || rooms.find(r => r.id === selectedId);
  };

  const isRoom = () => rooms.find(r => r.id === selectedId);

  const dup = () => {
    const s = getSel();
    if (!s) return;
    pushHistory();
    if (isRoom()) addRoom({ ...s, x: s.x + 30, y: s.y + 30 });
    else addObject({ ...s, x: s.x + 30, y: s.y + 30 });
    notify('Duplicated', 'success');
    onClose();
  };

  const del = () => {
    if (!selectedId) return;
    if (isRoom()) deleteRoom(selectedId);
    else deleteObject(selectedId);
    notify('Deleted');
    onClose();
  };

  const rot = (deg) => {
    const s = getSel();
    if (!s || isRoom()) return;
    updateObject(s.id, { rot: ((s.rot || 0) + deg) % 360 });
    onClose();
  };

  const flip = () => {
    const s = getSel();
    if (!s || isRoom()) return;
    updateObject(s.id, { w: s.h, h: s.w });
    onClose();
  };

  const snapToWall = () => {
    const s = getSel();
    if (!s || isRoom()) { notify('Select a furniture item', 'info'); onClose(); return; }
    const room = rooms.find(r => s.x >= r.x && s.y >= r.y && s.x + s.w <= r.x + r.w && s.y + s.h <= r.y + r.h);
    if (!room) { notify('Place item inside a room first', 'info'); onClose(); return; }
    pushHistory();
    const dN = Math.abs(s.y - room.y), dS = Math.abs((s.y + s.h) - (room.y + room.h));
    const dW = Math.abs(s.x - room.x), dE = Math.abs((s.x + s.w) - (room.x + room.w));
    const mn = Math.min(dN, dS, dW, dE);
    if (mn === dN) updateObject(s.id, { y: room.y + 10 });
    else if (mn === dS) updateObject(s.id, { y: room.y + room.h - s.h - 10 });
    else if (mn === dW) updateObject(s.id, { x: room.x + 10 });
    else updateObject(s.id, { x: room.x + room.w - s.w - 10 });
    notify('Snapped to wall'); onClose();
  };

  const centerInRoom = () => {
    const s = getSel();
    if (!s || isRoom()) { notify('Select a furniture item', 'info'); onClose(); return; }
    const room = rooms.find(r => s.x >= r.x - s.w && s.y >= r.y - s.h && s.x <= r.x + r.w && s.y <= r.y + r.h);
    if (!room) { notify('Place near a room first', 'info'); onClose(); return; }
    pushHistory();
    updateObject(s.id, { x: room.x + (room.w - s.w) / 2, y: room.y + (room.h - s.h) / 2 });
    notify('Centered in room'); onClose();
  };

  if (!pos) return null;
  return (
    <div onClick={e => e.stopPropagation()} style={{
      position: 'fixed', left: pos.x, top: pos.y,
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 7, padding: 3, zIndex: 2000, minWidth: 145,
      boxShadow: '0 6px 28px rgba(0,0,0,.45)', fontSize: 11,
    }}>
      {[
        ['Duplicate', dup, false],
        ['Properties', () => { useStore.getState().openSidebar('props'); onClose(); }, false],
        null,
        ['Rotate 90°', () => rot(90), false],
        ['Rotate 45°', () => rot(45), false],
        ['Flip H', flip, false],
        null,
        ['Snap to Wall', snapToWall, false],
        ['Center in Room', centerInRoom, false],
        null,
        ['Delete', del, true],
      ].map((item, i) =>
        item === null ? (
          <div key={i} style={{ height: 1, background: 'var(--border)', margin: '2px 0' }} />
        ) : (
          <div key={i} onClick={item[1]} style={{
            padding: '5px 9px', borderRadius: 4, cursor: 'pointer',
            color: item[2] ? 'var(--red)' : 'var(--text2)',
            transition: 'all .1s',
          }}
            onMouseEnter={e => e.target.style.background = 'var(--surface2)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            {item[0]}
          </div>
        )
      )}
    </div>
  );
}
