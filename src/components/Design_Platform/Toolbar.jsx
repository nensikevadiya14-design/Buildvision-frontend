import useStore from '../store/useStore';

const tools = [
  { id: 'select', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 3l14 9-7 2-2 7z"/></svg>, label: 'Select' },
  { id: 'wall', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="1"/></svg>, label: 'Walls' },
  { id: 'room', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>, label: 'Room' },
  { id: 'measure', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><line x1="2" y1="12" x2="22" y2="12"/><polyline points="7 7 2 12 7 17"/><polyline points="17 7 22 12 17 17"/></svg>, label: 'Measure' },
  { id: 'ai', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>, label: 'AI' },
];

const panels = [
  { id: 'furnish', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M6 7V5a2 2 0 012-2h8a2 2 0 012 2v2"/></svg>, label: 'Furnish' },
  { id: 'openings', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/></svg>, label: 'Openings' },
  { id: 'materials', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>, label: 'Materials' },
  { id: 'lighting', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18h6M10 22h4M12 2a7 7 0 017 7c0 2.38-1.19 4.47-3 5.74V17a1 1 0 01-1 1H9a1 1 0 01-1-1v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 017-7z"/></svg>, label: 'Lights' },
  null,
  { id: 'rooms', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>, label: 'Rooms' },
  { id: 'flat', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 20h20M4 20V10l8-7 8 7v10"/><rect x="9" y="14" width="6" height="6"/></svg>, label: 'Flat' },
  { id: 'props', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93A10 10 0 104.93 19.07 10 10 0 0019.07 4.93z"/></svg>, label: 'Props' },
  { id: 'layers', icon: <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>, label: 'Layers' },
];

export default function Toolbar() {
  const { tool, setTool, openSidebar, sidebarPanel, sidebarOpen, autoFurnish } = useStore();

  const btnStyle = (active) => ({
    width: 44, height: 44, borderRadius: 7, border: 'none', cursor: 'pointer',
    background: active ? 'var(--surface2)' : 'transparent',
    color: active ? 'var(--accent)' : 'var(--text2)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: 2, fontSize: 9, transition: 'all .15s',
  });

  return (
    <div style={{
      width: 56, background: 'var(--surface)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '5px 0',
      gap: 1, flexShrink: 0, overflowY: 'auto',
    }}>
      {tools.map(t => (
        <button key={t.id} title={t.label} onClick={() => t.id === 'ai' ? autoFurnish() : setTool(t.id)}
          style={btnStyle(tool === t.id)}>
          {t.icon}{t.label}
        </button>
      ))}
      <div style={{ width: 28, height: 1, background: 'var(--border)', margin: '2px 0' }} />
      {panels.map((p, i) => p === null ? (
        <div key={i} style={{ width: 28, height: 1, background: 'var(--border)', margin: '2px 0' }} />
      ) : (
        <button key={p.id} title={p.label}
          onClick={() => sidebarOpen && sidebarPanel === p.id ? useStore.getState().closeSidebar() : openSidebar(p.id)}
          style={btnStyle(sidebarOpen && sidebarPanel === p.id)}>
          {p.icon}{p.label}
        </button>
      ))}
    </div>
  );
}
