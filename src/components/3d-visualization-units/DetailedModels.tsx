import { Box, Cylinder, Sphere, Torus, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { UnitData } from '../../lib/refineryData';

interface Props {
  unit: UnitData;
}

export function DetailedUnitModel({ unit }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const flowRef1 = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (flowRef1.current) {
       flowRef1.current.position.y = (t * 1.5) % 8 - 4;
    }
    if (liquidRef.current) {
       liquidRef.current.scale.y = 1 + Math.sin(t * 0.5) * 0.05;
    }
  });

  const materials = useMemo(() => {
    return {
      xray: new THREE.MeshStandardMaterial({
        color: unit.color,
        transparent: true,
        opacity: 0.15,
        metalness: 0.8,
        roughness: 0.2,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 0.1,
        roughness: 0.05,
        transmission: 0.95,
        thickness: 0.5,
        transparent: true,
        opacity: 0.3,
      }),
      liquid: new THREE.MeshStandardMaterial({
        color: '#3498db',
        emissive: '#2980b9',
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.7,
      }),
      hotLiquid: new THREE.MeshStandardMaterial({
        color: '#e74c3c',
        emissive: '#c0392b',
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.7,
      }),
      metal: new THREE.MeshStandardMaterial({
        color: '#7f8c8d',
        metalness: 1,
        roughness: 0.2,
      }),
      internal: new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.6,
      }),
    };
  }, [unit.color]);

  const DistillationColumn = () => (
    <group>
      {/* Main Column Body */}
      <Cylinder args={[3, 3, 16, 32]} material={materials.glass}>
         {/* Internal Trays (Zig-Zag pattern) */}
         {[...Array(10)].map((_, i) => (
           <group key={i} position={[0, -7 + i * 1.6, 0]}>
             <Box 
               args={[4.5, 0.1, 4]} 
               position={[(i % 2 === 0 ? 0.8 : -0.8), 0, 0]} 
               material={materials.metal} 
             />
             <Box 
               args={[0.05, 1.2, 4]} 
               position={[(i % 2 === 0 ? 2.8 : -2.8), -0.6, 0]} 
               material={materials.metal} 
             />
           </group>
         ))}
         
         {/* Liquid Level Indicator at bottom */}
         <mesh position={[0, -6, 0]} ref={liquidRef}>
           <cylinderGeometry args={[2.9, 2.9, 4, 32]} />
           <primitive object={materials.liquid} attach="material" />
         </mesh>
      </Cylinder>

      {/* Condenser (Top Right) */}
      <group position={[8, 7, 0]}>
         <Cylinder args={[1.5, 1.5, 4, 32]} rotation={[0, 0, 0]} material={materials.metal} />
         {/* Cooling Water Coils */}
         <Torus args={[1.2, 0.1, 16, 100]} position={[0, 0, 0]} rotation={[Math.PI/2, 0, 0]} material={materials.internal} />
         <Text position={[0, 3, 0]} fontSize={0.5} color="white">Condenser</Text>
         <Text position={[2, 0.5, 0]} fontSize={0.3} color="#10b981">Cooling Water</Text>
         {/* Piping to Accumulator */}
         <Cylinder args={[0.2, 0.2, 3, 16]} position={[0, -3.5, 0]} material={materials.metal} />
         {/* Line from Column to Condenser */}
         <Cylinder args={[0.2, 0.2, 5, 16]} rotation={[0, 0, Math.PI/2]} position={[-4, 2, 0]} material={materials.metal} />
         <Cylinder args={[0.2, 0.2, 5, 16]} rotation={[0, 0, 0]} position={[-6.5, 4.5, 0]} material={materials.metal} />
      </group>

      {/* Accumulator (Mid Right) */}
      <group position={[8, 2, 0]}>
         <Cylinder args={[1.5, 1.5, 3, 32]} material={materials.glass}>
            <mesh position={[0, -0.5, 0]}>
               <cylinderGeometry args={[1.4, 1.4, 1.5, 32]} />
               <primitive object={materials.liquid} attach="material" />
            </mesh>
         </Cylinder>
         <Text position={[0, 2, 0]} fontSize={0.5} color="white">Accumulator</Text>
         {/* Top Product Outlet */}
         <Cylinder args={[0.2, 0.2, 4, 16]} rotation={[0, 0, Math.PI/2]} position={[3, -1.5, 0]} material={materials.metal} />
         <Text position={[5, -2, 0]} fontSize={0.4} color="#3498db">Top Product</Text>
         {/* Reflux Pump Icon-style Representation */}
         <Sphere args={[0.5, 16, 16]} position={[-1, -3, 0]} material={materials.metal} />
         <Cylinder args={[0.2, 0.2, 5, 16]} position={[-5, -1, 0]} rotation={[0, 0, 0]} material={materials.metal} />
         <Text position={[-6, -1, 0]} fontSize={0.3} color="#34d399">Reflux</Text>
      </group>

      {/* Reboiler (Bottom Right) */}
      <group position={[6, -7, 0]}>
         <Cylinder args={[2, 2, 4, 32]} material={materials.metal} />
         {/* Steam Coils */}
         {[...Array(3)].map((_, i) => (
            <Torus key={i} args={[1.6, 0.15, 16, 100]} position={[0, -1 + i * 1, 0]} rotation={[Math.PI/2, 0, 0]} material={materials.hotLiquid} />
         ))}
         <Text position={[0, 3, 0]} fontSize={0.5} color="white">Reboiler</Text>
         <Text position={[3, 0.5, 0]} fontSize={0.3} color="#e74c3c">Steam Flow</Text>
         {/* Vapor Return to Column */}
         <Cylinder args={[0.3, 0.3, 4, 16]} rotation={[0, 0, Math.PI/2]} position={[-3, 1, 0]} material={materials.metal} />
         <Text position={[-3, 2, 0]} fontSize={0.3} color="#bdc3c7">Vapor Return</Text>
      </group>

      {/* Main Feed Inlet */}
      <group position={[-6, 0, 0]}>
         <Cylinder args={[0.3, 0.3, 4, 16]} rotation={[0, 0, Math.PI/2]} position={[1, 0, 0]} material={materials.metal} />
         <Text position={[-2, 0.5, 0]} fontSize={0.5} color="white">Feed Mixture</Text>
      </group>

      {/* Bottom Product Outlet */}
      <group position={[0, -12, 0]}>
         <Cylinder args={[0.2, 0.2, 6, 16]} position={[4, 1, 0]} rotation={[0, 0, Math.PI/2]} material={materials.metal} />
         <Text position={[7, 0.5, 0]} fontSize={0.4} color="#e67e22">Bottom Product</Text>
      </group>

      {/* Flow Arrows/Particles */}
      <group ref={flowRef1}>
         <Sphere args={[0.2, 16, 16]} position={[0, 0, 4]} material={materials.internal} />
         <Sphere args={[0.2, 16, 16]} position={[0.5, 2, 3.5]} material={materials.internal} />
      </group>
    </group>
  );

  const ReactorUnit = () => (
    <group>
      <Cylinder args={[4, 4, 12, 32]} material={materials.glass} />
      <Cylinder args={[3.8, 3.8, 10, 32]} material={materials.internal} />
      <Torus args={[4.2, 0.1, 16, 100]} position={[0, 4, 0]} rotation={[Math.PI/2, 0, 0]} material={materials.metal} />
      <Torus args={[4.2, 0.1, 16, 100]} position={[0, -4, 0]} rotation={[Math.PI/2, 0, 0]} material={materials.metal} />
      <Text position={[0, 7, 0]} fontSize={0.6} color="white">Catalytic Reactor</Text>
    </group>
  );

  const FurnaceUnit = () => (
    <group>
      <Box args={[10, 8, 8]} material={materials.metal} />
      {[...Array(12)].map((_, i) => (
        <Torus key={i} args={[3.5, 0.1, 16, 100]} position={[0, -3 + i * 0.6, 0]} rotation={[Math.PI/2, 0, 0]} material={materials.hotLiquid} />
      ))}
      <Cylinder args={[1, 1, 12, 32]} position={[0, 8, 0]} material={materials.metal} />
      <Text position={[0, 10, 0]} fontSize={0.6} color="white">Process Furnace</Text>
    </group>
  );

  const renderContent = () => {
    switch (unit.type) {
      case 'TALL_COLUMN':
      case 'FAT_COLUMN':
        return <DistillationColumn />;
      case 'REACTOR_GROUP':
        return <ReactorUnit />;
      case 'FURNACE':
        return <FurnaceUnit />;
      default:
        return (
          <group>
            <Box args={[6, 6, 6]} material={materials.xray} />
            <Box args={[6.1, 6.1, 6.1]}>
               <meshStandardMaterial attach="material" color="#7f8c8d" metalness={1} roughness={0.2} wireframe />
            </Box>
            <Sphere args={[2, 32, 32]} material={materials.liquid} />
          </group>
        );
    }
  };

  return (
    <group ref={groupRef}>
      {renderContent()}
    </group>
  );
}
