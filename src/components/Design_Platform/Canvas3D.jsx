import { Suspense, useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html, Grid } from '@react-three/drei';
import * as THREE from 'three';
import useStore from '../store/useStore';

import { Block, ObjectMesh, RoomMesh } from './ThreeComponents';


// === SCENE CONTROLLER ===
function Scene() {
  const { rooms, objects, wallH, showWalls, lightAmbient, selectedId, setSel3Id, setSelectedId, openSidebar } = useStore();
  const controlsRef = useRef();

  // Calculate center of rooms to orbit around
  const center = useMemo(() => {
    if (rooms.length === 0) return [0, 0, 0];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    rooms.forEach(r => {
      minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
    });
    return [(minX + maxX) / 2, 0, (minY + maxY) / 2];
  }, [rooms]);

  const onSelect = (id) => {
    setSel3Id(id);
    setSelectedId(id);
    openSidebar('props');
  };

  const onDeselect = (e) => {
    // Only deselect if clicked directly on the ground
    setSel3Id(null);
    setSelectedId(null);
  };

  return (
    <>
      <OrbitControls ref={controlsRef} target={center} makeDefault maxPolarAngle={Math.PI / 2.1} />
      
      {/* Lights & Environment */}
      <ambientLight intensity={lightAmbient || 0.8} />
      <Environment preset="city" />
      <directionalLight 
        castShadow 
        position={[center[0] + 600, 1500, center[2] + 400]} 
        intensity={1.8} 
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0005}
        shadow-camera-left={-1000}
        shadow-camera-right={1000}
        shadow-camera-top={1000}
        shadow-camera-bottom={-1000}
        shadow-camera-far={3000}
      />
      <directionalLight position={[center[0] - 500, 500, center[2] - 400]} intensity={0.6} />

      {/* Infinite Editor Grid */}
      <Grid 
        infiniteGrid 
        fadeDistance={8000} 
        cellColor="#e6e8e9" 
        sectionColor="#ced2d6" 
        sectionSize={100} 
        cellSize={20} 
        position={[0, -0.2, 0]} 
        onPointerDown={onDeselect}
      />

      {/* Render Rooms */}
      {rooms.map(r => <RoomMesh key={r.id} room={r} wallH={wallH} showWalls={showWalls} selected={selectedId === r.id} onPointerDown={onSelect} />)}

      {/* Render Objects */}
      {objects.map(o => <ObjectMesh key={o.id} obj={o} selected={selectedId === o.id} onPointerDown={onSelect} />)}

      <ContactShadows position={[0, 0.2, 0]} opacity={0.4} scale={2000} blur={2} far={200} />
    </>
  );
}


// === MAIN WRAPPER ===
export default function Canvas3D() {
  const { view, rooms, mode3, setMode3, showWalls, setShowWalls, sel3Id, updateObject, pushHistory, addObject, notify, deleteObject, darkMode } = useStore();
  
  const initCenter = useMemo(() => {
    if (!rooms || rooms.length === 0) return [0, 0, 0];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    rooms.forEach(r => {
      minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
    });
    return [(minX + maxX) / 2, 0, (minY + maxY) / 2];
  }, [rooms]);

  const glConfig = useMemo(() => ({ antialias: true, stencil: false, depth: true, preserveDrawingBuffer: true }), []);
  const shadowConfig = useMemo(() => ({ type: THREE.PCFShadowMap }), []);

  const bgColor = darkMode ? '#1a1c24' : '#eff1f5';
  const gridColor1 = darkMode ? '#333642' : '#d1d5db';
  const gridColor2 = darkMode ? '#262933' : '#e5e7eb';

  // if (view !== '3d') return null; // Removed to allow export when hidden

  return (
    <div style={{ flex: 1, position: 'relative', overflow: 'hidden', width: '100%', height: '100%', display: view === '3d' ? 'flex' : 'none' }}>
      
      <Canvas 
        shadows={shadowConfig} 
        gl={glConfig}
        onCreated={({ gl }) => {
          gl.domElement.setAttribute('data-thumbnail', '3d');
        }}
        camera={{ position: [initCenter[0], 1800, initCenter[2] + 1200], fov: 32, far: 30000 }}
      >
        <color attach="background" args={[bgColor]} />
        <Scene />
        <gridHelper args={[40000, 100, gridColor1, gridColor2]} position={[initCenter[0], 0, initCenter[2]]} />
      </Canvas>

      {/* Toolbar */}
      <div style={{
        position:'absolute', left:'50%', top:10, transform:'translateX(-50%)',
        display:'flex', gap:3, background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:8, padding:3, zIndex:10, boxShadow:'0 2px 12px rgba(0,0,0,0.3)',
        flexWrap:'nowrap', overflowX:'auto', maxWidth:'96vw',
      }}>
        {[['Walls','showWalls']].map(([label,key])=>(
          <button key={key} onClick={() => setShowWalls(!showWalls)}
            style={{ height:28, padding:'0 9px', borderRadius:5, border:'none', cursor:'pointer', fontSize:11, fontWeight:500, fontFamily:'inherit', background:showWalls?'var(--surface2)':'transparent', color:showWalls?'var(--text)':'var(--text2)', whiteSpace:'nowrap' }}
          >{label}</button>
        ))}
      </div>

      {/* Selected object controls */}
      {sel3Id && (
        <div style={{
          position:'absolute', bottom:38, left:'50%', transform:'translateX(-50%)',
          background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
          padding:'4px 7px', display:'flex', gap:3, zIndex:20, alignItems:'center',
          flexWrap:'wrap', maxWidth:680, justifyContent:'center',
        }}>
          <span style={{fontSize:10,color:'var(--text2)'}}>
            {useStore.getState().objects.find(o=>o.id===sel3Id)?.nm||'Object'}
          </span>
          <div style={{width:1,height:16,background:'var(--border)'}}/>
          {[['←',-20,0],['→',20,0],['↑',0,-20],['↓',0,20]].map(([label,dx,dz])=>(
            <button key={label} onClick={()=>{
              const o=useStore.getState().objects.find(obj=>obj.id===sel3Id); if(!o) return;
              pushHistory(); updateObject(sel3Id,{x:o.x+dx, y:o.y+dz});
            }} style={{height:25,padding:'0 10px',borderRadius:5,border:'1px solid var(--border)',cursor:'pointer',fontSize:14,fontFamily:'inherit',background:'var(--surface2)',color:'var(--text)'}}>{label}</button>
          ))}
          <div style={{width:1,height:16,background:'var(--border)'}}/>
          {[['↺15',-15],['↻15',15],['↻90',90]].map(([label,deg])=>(
            <button key={label} onClick={()=>{
              const o=useStore.getState().objects.find(obj=>obj.id===sel3Id); if(!o) return;
              pushHistory(); updateObject(sel3Id,{rot:((o.rot||0)+deg)%360});
            }} style={{height:25,padding:'0 8px',borderRadius:5,border:'1px solid var(--border)',cursor:'pointer',fontSize:11,fontFamily:'inherit',background:'var(--surface2)',color:'var(--text2)'}}>{label}</button>
          ))}
          <div style={{width:1,height:16,background:'var(--border)'}}/>
          <button onClick={()=>{
            const o=useStore.getState().objects.find(obj=>obj.id===sel3Id); if(!o) return;
            pushHistory(); addObject({...o,x:o.x+40,y:o.y+40,id:undefined});
            notify('Duplicated','success');
          }} style={{height:25,padding:'0 8px',borderRadius:5,border:'1px solid var(--border)',cursor:'pointer',fontSize:10,color:'var(--green)',fontFamily:'inherit',background:'var(--surface2)'}}>Dup</button>
          <button onClick={()=>{
            deleteObject(sel3Id); useStore.getState().setSel3Id(null); notify('Deleted');
          }} style={{height:25,padding:'0 8px',borderRadius:5,border:'1px solid var(--border)',cursor:'pointer',fontSize:10,color:'var(--red)',fontFamily:'inherit',background:'var(--surface2)'}}>Del</button>
        </div>
      )}
    </div>
  );
}