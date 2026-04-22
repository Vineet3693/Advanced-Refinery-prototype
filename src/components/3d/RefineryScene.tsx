import { OrbitControls, PerspectiveCamera, Sky, Stars } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { units } from '../../lib/refineryData';
import { useRefineryStore, ViewMode } from '../../store';
import { Pipelines } from './Pipelines';
import { UnitModel } from './UnitModel';

function SceneContent() {
  const { dayMode, viewMode, selectedUnitId, spacingScale, explodedView } = useRefineryStore();
  const controlsRef = useRef<any>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useEffect(() => {
    if (!controlsRef.current || !cameraRef.current) return;

    const controls = controlsRef.current;
    
    // Animate camera to predefined views
    let targetPos = new THREE.Vector3();
    let camPos = new THREE.Vector3();

    if (selectedUnitId !== null) {
      const unit = units.find(u => u.id === selectedUnitId);
      if (unit) {
        const heightOffset = explodedView ? 20 : 0;
        targetPos.set(unit.position[0] * spacingScale, heightOffset, unit.position[2] * spacingScale);
        camPos.set((unit.position[0] * spacingScale) - 15, 15 + heightOffset, (unit.position[2] * spacingScale) + 20);
      }
    } else {
      targetPos.set(0, 0, 0);
      switch (viewMode) {
        case 'isometric':
          camPos.set(60 * spacingScale, 40 * spacingScale, 60 * spacingScale);
          break;
        case 'top':
          camPos.set(0, 120 * spacingScale, 0);
          break;
        case 'side':
          camPos.set(80 * spacingScale, 10 * spacingScale, 0);
          break;
        case 'walkthrough':
          camPos.set(0, 2, 40 * spacingScale);
          break;
      }
    }

    // GSAP would be nice here, but simple lerp in a frame loop or direct set works for now.
    // For simplicity, we just set the position.
    cameraRef.current.position.copy(camPos);
    controls.target.copy(targetPos);
    controls.update();

  }, [viewMode, selectedUnitId, spacingScale, explodedView]);

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[60, 40, 60]} fov={50} />
      <OrbitControls ref={controlsRef} maxPolarAngle={viewMode === 'top' ? 0 : Math.PI / 2 - 0.05} />
      
      <fog attach="fog" args={['#020617', 50, 400]} />
      
      {/* Environment */}
      {dayMode ? (
        <>
          <Sky sunPosition={[100, 20, 100]} turbidity={0.5} rayleigh={1} />
          <ambientLight intensity={0.4} />
          <directionalLight position={[100, 100, 50]} intensity={1.5} castShadow />
        </>
      ) : (
        <>
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <ambientLight intensity={0.1} />
          <pointLight position={[0, 50, 0]} intensity={0.5} color="#ffa500" />
          <directionalLight position={[100, 100, 50]} intensity={0.2} color="#000033" />
        </>
      )}

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial 
          color={dayMode ? '#334155' : '#020617'} 
          roughness={0.9} 
          metalness={0.1}
        />
      </mesh>
      
      {/* Subtle Grid */}
      <gridHelper args={[1000, 100, dayMode ? '#1e293b' : '#1e293b', dayMode ? '#0f172a' : '#0f172a']} position={[0, -0.05, 0]} />
      
      {/* Units */}
      {units.map(unit => (
        <UnitModel key={unit.id} data={unit} />
      ))}

      {/* Pipelines network */}
      <Pipelines />
    </>
  );
}

export function RefineryScene() {
  const { setSelectedUnitId } = useRefineryStore();

  return (
    <div className="w-full h-full absolute inset-0 z-0 bg-[#020617]">
      <Canvas 
        shadows
        onPointerMissed={() => setSelectedUnitId(null)}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
}
