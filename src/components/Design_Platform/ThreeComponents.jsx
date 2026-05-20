import { Html } from '@react-three/drei';

// Base box with shadows
export function Block({ position, args, color, material, materials, castShadow = true, receiveShadow = true }) {
  return (
    <mesh position={position} castShadow={castShadow} receiveShadow={receiveShadow}>
      <boxGeometry args={args} />
      {materials ? materials : (material ? material : <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />)}
    </mesh>
  );
}

// === FURNITURE GENERATORS ===
export function ObjectMesh({ obj, selected, onPointerDown }) {
  const { id, i: type, x, y, w, h: d, h3, c, rot, nm } = obj;
  const height = h3 || 60;
  const col = c || '#c8b8a2';

  // Translate top-left coords to center coords
  const cx = x + w / 2;
  const cz = y + d / 2;
  const cy = 0; // base Y is 0
  
  const rotation = [0, -(rot || 0) * (Math.PI / 180), 0];

  const outline = selected ? (
    <mesh position={[0, height / 2, 0]}>
      <boxGeometry args={[w + 2, height + 2, d + 2]} />
      <meshBasicMaterial color="#4f8aff" wireframe transparent opacity={0.6} />
    </mesh>
  ) : null;

  const label = selected ? (
    <Html position={[0, height + 20, 0]} center>
      <div style={{ background: 'var(--accent)', color: '#fff', padding: '2px 6px', borderRadius: 4, fontSize: 10, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
        {nm || type || 'Object'}
      </div>
    </Html>
  ) : null;

  const buildMesh = () => {
    switch (type) {
      case 'bed':
        return (
          <group>
            <Block position={[0, 10, 0]} args={[w - 4, 20, d - 4]} color="#503a28" />
            <Block position={[0, 22, 0]} args={[w - 8, 12, d - 8]} color="#f4f6f8" />
            <Block position={[0, 28, -d / 2 + 5]} args={[w, 56, 10]} color="#4a3625" />
            <Block position={[-w / 4, 28, -d / 2 + 25]} args={[w / 3, 6, 20]} color="#ffffff" />
            <Block position={[w / 4, 28, -d / 2 + 25]} args={[w / 3, 6, 20]} color="#ffffff" />
            <Block position={[0, 30, d * 0.15]} args={[w + 2, 4, d * 0.7]} color={col || '#5e7285'} />
            <Block position={[-w / 2 - 1, 20, d * 0.15]} args={[4, 18, d * 0.7]} color={col || '#5e7285'} />
            <Block position={[w / 2 + 1, 20, d * 0.15]} args={[4, 18, d * 0.7]} color={col || '#5e7285'} />
            <Block position={[0, 20, d / 2 + 1]} args={[w + 2, 18, 4]} color={col || '#5e7285'} />
          </group>
        );
      case 'sofa':
        return (
          <group>
            <Block position={[0, 9, 0]} args={[w, 18, d]} color={col} />
            <Block position={[0, 26, -d / 2 + 6]} args={[w, 36, 12]} color={col} />
            <Block position={[-w / 2 + 6, 22, 0]} args={[12, 26, d]} color={col} />
            <Block position={[w / 2 - 6, 22, 0]} args={[12, 26, d]} color={col} />
          </group>
        );
      case 'table':
        return (
          <group>
            <Block position={[0, 35, 0]} args={[w, 6, d]} color={col} />
            <Block position={[-w / 2 + 5, 17, -d / 2 + 5]} args={[5, 34, 5]} color="#444" />
            <Block position={[w / 2 - 5, 17, -d / 2 + 5]} args={[5, 34, 5]} color="#444" />
            <Block position={[-w / 2 + 5, 17, d / 2 - 5]} args={[5, 34, 5]} color="#444" />
            <Block position={[w / 2 - 5, 17, d / 2 - 5]} args={[5, 34, 5]} color="#444" />
          </group>
        );
      case 'chair':
        return (
          <group>
            <Block position={[0, 23, 0]} args={[w - 2, 6, d - 2]} color={col} />
            <Block position={[0, 42, -d / 2 + 4]} args={[w - 2, 38, 6]} color={col} />
            <Block position={[-w / 2 + 4, 11, -d / 2 + 4]} args={[4, 22, 4]} color="#333" />
            <Block position={[w / 2 - 4, 11, -d / 2 + 4]} args={[4, 22, 4]} color="#333" />
            <Block position={[-w / 2 + 4, 11, d / 2 - 4]} args={[4, 22, 4]} color="#333" />
            <Block position={[w / 2 - 4, 11, d / 2 - 4]} args={[4, 22, 4]} color="#333" />
          </group>
        );
      case 'wardrobe':
      case 'cabinet':
        return (
          <group>
            <Block position={[0, height / 2, 0]} args={[w, height, d]} color={col || '#3a3a3a'} />
            <Block position={[-w / 4 - 1, height / 2, d / 2 + 1]} args={[w / 2 - 4, height - 10, 2]} color="#fcfcfc" />
            <Block position={[w / 4 + 1, height / 2, d / 2 + 1]} args={[w / 2 - 4, height - 10, 2]} color="#fcfcfc" />
            <Block position={[-4, height / 2, d / 2 + 3]} args={[2, 20, 2]} color="#aaaaaa" />
            <Block position={[4, height / 2, d / 2 + 3]} args={[2, 20, 2]} color="#aaaaaa" />
          </group>
        );
      case 'door':
      case 'door-double':
        return (
          <group>
            <Block position={[0, height / 2, 0]} args={[w, height, d + 12]} color="#ffffff" />
            <Block position={[0, height / 2, 0]} args={[w - 8, height - 8, d + 12.5]} color="#b57a50" />
          </group>
        );
      case 'window':
        return (
          <group>
            <Block position={[0, height / 2, 0]} args={[w, height, d + 10]} color="#ffffff" />
            <mesh position={[0, height / 2, 0]}>
              <boxGeometry args={[w - 8, height - 8, d + 11]} />
              <meshStandardMaterial color="#88ccff" transparent opacity={0.4} roughness={0.1} metalness={0.9} />
            </mesh>
          </group>
        );
      case 'fridge':
        return <Block position={[0, height / 2, 0]} args={[w, height, d]} color="#d4d4d4" />;
      case 'oven':
        return <Block position={[0, height / 2, 0]} args={[w, height, d]} color="#333" />;
      case 'plant':
      case 'tree':
        return (
          <group>
            <mesh position={[0, 15, 0]} castShadow>
              <cylinderGeometry args={[w / 3, w / 4, 30, 16]} />
              <meshStandardMaterial color="#c87840" />
            </mesh>
            <mesh position={[0, 30 + w / 2, 0]} castShadow>
              <sphereGeometry args={[w / 2, 16, 16]} />
              <meshStandardMaterial color="#4a9a35" />
            </mesh>
          </group>
        );
      case 'tv':
        return (
          <group>
            <Block position={[0, 4, 0]} args={[w * 0.4, 8, d * 0.6]} color="#222" />
            <Block position={[0, 25, 0]} args={[w, 50, d*0.2]} color="#111" />
          </group>
        );
      default:
        return <Block position={[0, height / 2, 0]} args={[w, height, d]} color={col} />;
    }
  };

  return (
    <group position={[cx, cy, cz]} rotation={rotation} onPointerDown={(e) => { if (onPointerDown) { e.stopPropagation(); onPointerDown(id); } }}>
      {buildMesh()}
      {outline}
      {label}
    </group>
  );
}

// === ROOM GENERATOR ===
export function RoomMesh({ room, wallH, showWalls, selected, onPointerDown }) {
  const { id, x, y, w, h: d, color } = room;
  const Ht = wallH || 240;
  const cx = x + w / 2;
  const cz = y + d / 2;

  const floor = (
    <mesh position={[cx, 0.5, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow onPointerDown={(e) => { if (onPointerDown) { e.stopPropagation(); onPointerDown(id); } }}>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color={color || '#c29b74'} roughness={0.4} metalness={0.1} />
    </mesh>
  );

  const outline = selected ? (
    <mesh position={[cx, 1.2, cz]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial color="#4f8aff" wireframe transparent opacity={0.6} />
    </mesh>
  ) : null;

  const WT = 10; 
  const mExt = (i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#ffffff" roughness={0.9} />;
  const mInt = (i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#ffffff" roughness={0.7} />;
  const mTop = (i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#3e474f" roughness={1.0} />;
  
  const backMats = [mExt(0), mExt(1), mTop(2), mExt(3), mInt(4), mExt(5)];
  const frontMats = [mExt(0), mExt(1), mTop(2), mExt(3), mExt(4), mInt(5)];
  const leftMats = [mInt(0), mExt(1), mTop(2), mExt(3), mExt(4), mExt(5)];
  const rightMats = [mExt(0), mInt(1), mTop(2), mExt(3), mExt(4), mExt(5)];

  const walls = showWalls ? (
    <group>
      <Block position={[cx, Ht / 2, y - WT / 2]} args={[w + WT * 2, Ht, WT]} materials={backMats} />
      <Block position={[cx, Ht / 2, y + d + WT / 2]} args={[w + WT * 2, Ht, WT]} materials={frontMats} />
      <Block position={[x - WT / 2, Ht / 2, cz]} args={[WT, Ht, d]} materials={leftMats} />
      <Block position={[x + w + WT / 2, Ht / 2, cz]} args={[WT, Ht, d]} materials={rightMats} />
      <Block position={[cx, 4, y + 2]} args={[w, 8, 4]} color="#f0f0f0" />
      <Block position={[cx, 4, y + d - 2]} args={[w, 8, 4]} color="#f0f0f0" />
      <Block position={[x + 2, 4, cz]} args={[4, 8, d - 8]} color="#f0f0f0" />
      <Block position={[x + w - 2, 4, cz]} args={[4, 8, d - 8]} color="#f0f0f0" />
    </group>
  ) : null;

  return (
    <group>
      {floor}
      {walls}
      {outline}
    </group>
  );
}
