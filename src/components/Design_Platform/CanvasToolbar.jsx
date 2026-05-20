import useStore from '../store/useStore';

export default function CanvasToolbar() {
  const { tool, setTool, gridOn, setGridOn, snapOn, setSnapOn, view, clearAll, notify } = useStore();
  if (view !== '2d') return null;

  const btn = (label, active, onClick) => (
    <button key={label} onClick={onClick}
      style={{
        height: 28, padding: '0 9px', borderRadius: 5, border: 'none', cursor: 'pointer',
        fontSize: 11, fontWeight: 500, fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', gap: 4,
        background: active ? 'var(--accent)' : 'transparent',
        color: active ? '#fff' : 'var(--text2)',
        transition: 'background .15s, color .15s',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = 'var(--surface2)';
          e.currentTarget.style.color = 'var(--text)';
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--text2)';
        }
      }}
    >{label}</button>
  );

  return (
    <div style={{
      position: 'absolute', left: '50%', top: 10, transform: 'translateX(-50%)',
      display: 'flex', gap: 3, background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 8, padding: 3, zIndex: 10,
      boxShadow: '0 2px 12px rgba(0,0,0,0.25)',
    }}>
      {btn('↖ Select', tool === 'select', () => setTool('select'))}
      <div style={{ width: 1, background: 'var(--border)', margin: '3px 0' }} />
      {btn('⬜ Wall', tool === 'wall', () => setTool('wall'))}
      {btn('🏠 Room', tool === 'room', () => setTool('room'))}
      {btn('📏 Measure', tool === 'measure', () => setTool('measure'))}
      <div style={{ width: 1, background: 'var(--border)', margin: '3px 0' }} />
      {btn('Grid', gridOn, () => { setGridOn(!gridOn); notify(gridOn ? 'Grid off' : 'Grid on'); })}
      {btn('Snap', snapOn, () => { setSnapOn(!snapOn); notify(snapOn ? 'Snap off' : 'Snap on'); })}
      {btn('Fit [F]', false, () => useStore.getState()._fitScreen?.())}
      <div style={{ width: 1, background: 'var(--border)', margin: '3px 0' }} />
      <button
        onClick={() => { if (!confirm('Clear all rooms and furniture?')) return; clearAll(); notify('Canvas cleared', 'info'); }}
        style={{
          height: 28, padding: '0 9px', borderRadius: 5, border: 'none', cursor: 'pointer',
          fontSize: 11, fontWeight: 500, fontFamily: 'inherit',
          background: 'transparent', color: 'var(--red)', transition: 'background .15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,107,0.12)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >Clear</button>
    </div>
  );
}
