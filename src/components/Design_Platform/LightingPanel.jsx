import useStore from '../store/useStore';

export default function LightingPanel() {
  const { lightAmbient, setLightAmbient, sunAngle, setSunAngle } = useStore();
  const row = (label, val, onChange, min, max, unit) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
      <label style={{ fontSize: 11, color: 'var(--text2)', minWidth: 50 }}>{label}</label>
      <input type="range" min={min} max={max} value={val} onChange={e => onChange(+e.target.value)} style={{ flex: 1, accentColor: 'var(--accent)' }} />
      <span style={{ fontSize: 11, color: 'var(--text2)', minWidth: 36, textAlign: 'right' }}>{val}{unit}</span>
    </div>
  );
  return (
    <div style={{ padding: 9 }}>
      <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>Ambient Light</div>
      {row('Intensity', Math.round(lightAmbient * 100), v => setLightAmbient(v / 100), 0, 100, '%')}
      <div style={{ fontSize: 9, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5, marginTop: 11 }}>Sun</div>
      {row('Angle', sunAngle, setSunAngle, 0, 360, '°')}
    </div>
  );
}
