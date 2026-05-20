import * as THREE from 'three';
import { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import useStore from '../store/useStore';
import { ObjectMesh, RoomMesh } from './ThreeComponents';

const MW = 280, MH = 196;

function MiniScene() {
  const { rooms, objects, wallH, showWalls } = useStore();

  const center = useMemo(() => {
    if (rooms.length === 0) return [0, 0, 0];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    rooms.forEach(r => {
      minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
    });
    return [(minX + maxX) / 2, 0, (minY + maxY) / 2];
  }, [rooms]);

  return (
    <>
      <OrbitControls target={center} makeDefault maxPolarAngle={Math.PI / 2.1} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[center[0] + 1000, 3000, center[2] + 1000]} intensity={1.5} />
      
      {rooms.map(r => <RoomMesh key={r.id} room={r} wallH={wallH} showWalls={showWalls} />)}
      {objects.map(o => <ObjectMesh key={o.id} obj={o} />)}
    </>
  );
}

export default function Mini3D() {
  const { view, rooms, mini3dOn, setMini3dOn, darkMode } = useStore();

  const { center, dist } = useMemo(() => {
    if (!rooms || rooms.length === 0) return { center: [0, 0, 0], dist: 1200 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    rooms.forEach(r => {
      minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
    });
    const cx = (minX + maxX) / 2;
    const cz = (minY + maxY) / 2;
    const span = Math.max(maxX - minX, maxY - minY, 100);
    return { center: [cx, 0, cz], dist: Math.max(1000, span * 1.8) };
  }, [rooms]);

  const glConfig = useMemo(() => ({ antialias: true, stencil: false, depth: true, powerPreference: 'low-power', preserveDrawingBuffer: true }), []);

  const bgColor = darkMode ? '#1a1c24' : '#eff1f5';
  const gridColor1 = darkMode ? '#333642' : '#d1d5db';
  const gridColor2 = darkMode ? '#262933' : '#e5e7eb';

  if (view !== '2d') return null;

  return (
    <>
      <button
        onClick={() => setMini3dOn(!mini3dOn)}
        style={{
          position: 'absolute', top: 20,
          right: mini3dOn ? 298 : 12,
          height: 24, padding: '0 9px', borderRadius: 5,
          border: '1px solid rgba(79,138,255,.4)',
          background: 'var(--surface)', color: 'var(--accent)',
          fontSize: 9, fontWeight: 700, cursor: 'pointer',
          zIndex: 31, letterSpacing: '.04em', whiteSpace: 'nowrap',
          transition: 'right .2s',
        }}
      >
        {mini3dOn ? '✕ Close' : '⬛ 3D Preview'}
      </button>

      {mini3dOn && (
        <div style={{
          position: 'absolute', top: 20, right: 12,
          width: MW, height: MH,
          borderRadius: 10, overflow: 'hidden',
          border: '1px solid var(--border)',
          background: bgColor, zIndex: 30,
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
        }}>
          <Suspense fallback={null}>
            <Canvas 
              gl={glConfig}
              camera={{ position: [center[0] + dist * 0.4, dist * 0.75, center[2] + dist * 0.4], fov: 32, far: 50000, near: 1.0 }}
              onCreated={({ gl }) => { 
                gl.setClearColor(bgColor);
                gl.domElement.setAttribute('data-thumbnail', '3d');
              }}
            >
              <MiniScene />
              <gridHelper args={[40000, 100, gridColor1, gridColor2]} position={[center[0], 0, center[2]]} />
            </Canvas>
          </Suspense>
          
          <div style={{
            position: 'absolute', bottom: 5, left: 0, right: 0,
            textAlign: 'center', fontSize: 8, color: 'rgba(0,0,0,.22)',
            pointerEvents: 'none', letterSpacing: '.04em',
          }}>
            drag·orbit &nbsp; scroll·zoom
          </div>
        </div>
      )}
    </>
  );
}