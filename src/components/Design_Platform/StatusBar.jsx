import useStore from '../store/useStore';

export default function StatusBar() {
  const { zoom, tool, rooms, objects } = useStore();
  return (
    <div style={{ height: 24, background: 'var(--surface)', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 12px', gap: 12, fontSize: 10, color: 'var(--text3)', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)' }} />
        <span>Auto-saved</span>
      </div>
      <div>Tool: <span style={{ color: 'var(--text)' }}>{tool.charAt(0).toUpperCase() + tool.slice(1)}</span></div>
      <div>Zoom: <span style={{ color: 'var(--text)' }}>{Math.round(zoom * 100)}%</span></div>
      <div>Objects: <span style={{ color: 'var(--text)' }}>{objects.length + rooms.length}</span></div>
      <div style={{ flex: 1 }} />
      <div style={{ color: 'var(--accent2)' }}>SpaceForge v4 · React + Three.js</div>
    </div>
  );
}
