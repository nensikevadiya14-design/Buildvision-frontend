import useStore from '../store/useStore';

export default function ZoomControls({ onFit }) {
  const { zoom, setZoom, view } = useStore();
  if (view !== '2d') return null;
  return (
    <div style={{ position: 'absolute', right: 12, bottom: 38, display: 'flex', flexDirection: 'column', gap: 3, zIndex: 10 }}>
      <button onClick={() => setZoom(Math.min(6, zoom * 1.2))} style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--surface)', color: 'var(--text)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
      <div style={{ fontSize: 9, color: 'var(--text2)', textAlign: 'center', fontWeight: 500 }}>{Math.round(zoom * 100)}%</div>
      <button onClick={() => setZoom(Math.max(0.15, zoom / 1.2))} style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--surface)', color: 'var(--text)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
      <button onClick={onFit} title="Fit" style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--surface)', color: 'var(--text)', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>[]</button>
    </div>
  );
}
