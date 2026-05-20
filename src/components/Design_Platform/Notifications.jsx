import useStore from '../store/useStore';

export default function Notifications() {
  const notifications = useStore(s => s.notifications);
  const typeColors = { success: '#3ecf8e', info: '#4f8aff', warn: '#ff9f43' };

  return (
    <div style={{
      position: 'fixed', top: 55, right: 12, zIndex: 2000,
      display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      {notifications.map(n => (
        <div key={n.id} style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderLeft: '3px solid ' + (typeColors[n.type] || '#4f8aff'),
          borderRadius: 7, padding: '7px 11px', fontSize: 11,
          boxShadow: '0 4px 18px rgba(0,0,0,.35)', maxWidth: 220,
          animation: 'slin .22s ease',
        }}>
          {n.msg}
        </div>
      ))}
    </div>
  );
}
