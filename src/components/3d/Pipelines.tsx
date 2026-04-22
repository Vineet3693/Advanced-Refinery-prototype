import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { units } from '../../lib/refineryData';
import { useRefineryStore } from '../../store';

function PipelineSegment({ points, color, isConnected, isIncoming, isOutgoing, isUnrelated, flowAnimation }: any) {
  const lineRef = useRef<any>(null);
  const particleGroupRef = useRef<THREE.Group>(null);
  const isActive = isConnected && !isUnrelated;

  // Create a curve from the points for the particle to follow
  const curve = useMemo(() => {
    const vec3Points = points.map((p: any) => new THREE.Vector3(p[0], p[1], p[2]));
    // Use CatmullRomCurve3 with tension 0 for sharp connected lines, slightly smoothed
    return new THREE.CatmullRomCurve3(vec3Points, false, 'catmullrom', 0.01);
  }, [points]);

  // Particles state - 3 particles distributed along the curve
  const particles = useMemo(() => {
    return Array.from({ length: 3 }).map((_, i) => ({
      offset: i / 3, // starting offset from 0 to 1
      speed: 0.1 + Math.random() * 0.05, // travel time
    }));
  }, []);

  useFrame((state, delta) => {
    if (lineRef.current && lineRef.current.material) {
      const time = state.clock.getElapsedTime();
      let pulseIntensity = 1;
      
      if (flowAnimation) {
        // Stronger pulse for connected, lighter pulse for others
        const amplitude = isConnected ? 0.4 : 0.15;
        const speed = isConnected ? 8 : 4;
        pulseIntensity = 1.0 - amplitude + amplitude * Math.sin(time * speed);
      }
      
      lineRef.current.material.opacity = (isUnrelated ? 0.05 : (isConnected ? 1.0 : 0.6)) * pulseIntensity;
    }

    if (flowAnimation && particleGroupRef.current && !isUnrelated) {
      particleGroupRef.current.children.forEach((child, i) => {
        particles[i].offset = (particles[i].offset + delta * particles[i].speed) % 1;
        const pos = curve.getPointAt(particles[i].offset);
        child.position.copy(pos);
      });
    }
  });

  const opacity = isUnrelated ? 0.05 : (isConnected ? 1.0 : 0.6);
  
  let activeColor = color;
  if (isConnected) {
    if (isIncoming) activeColor = '#4ade80'; // Green-400
    if (isOutgoing) activeColor = '#f87171'; // Red-400
  }
  
  const activeLineWidth = isConnected ? 6 : 3;

  return (
    <group>
      <Line
        ref={lineRef}
        points={points}
        color={activeColor}
        lineWidth={activeLineWidth}
        dashed={false}
        transparent
        opacity={opacity}
      />
      {(!isUnrelated && flowAnimation) && (
        <group ref={particleGroupRef}>
          {particles.map((_, index) => (
            <mesh key={index}>
              <sphereGeometry args={[isConnected ? 0.4 : 0.25, 8, 8]} />
              <meshBasicMaterial color={isConnected ? '#ffffff' : activeColor} transparent opacity={isConnected ? 0.9 : 0.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

export function Pipelines() {
  const { flowAnimation, selectedUnitId, spacingScale } = useRefineryStore();

  const lines: any[] = [];

  units.forEach(source => {
    source.connections.forEach(targetId => {
      const target = units.find(u => u.id === targetId);
      if (target) {
        // Create an orthogonal path instead of straight line to look like pipes
        const start = [source.position[0] * spacingScale, 0.5, source.position[2] * spacingScale] as [number, number, number];
        const end = [target.position[0] * spacingScale, 0.5, target.position[2] * spacingScale] as [number, number, number];
        
        const midX = start[0] + (end[0] - start[0]) / 2;
        const midZ1 = start[2];
        const midZ2 = end[2];

        // Points for orthogonal pipe route
        const points = [
          start,
          [midX, 0.5, midZ1] as [number, number, number],
          [midX, 2, midZ1] as [number, number, number], // go up on pipe rack
          [midX, 2, midZ2] as [number, number, number],
          [end[0], 2, midZ2] as [number, number, number],
          end
        ];

        const isOutgoing = source.id === selectedUnitId;
        const isIncoming = target.id === selectedUnitId;
        const isConnected = selectedUnitId !== null && (isOutgoing || isIncoming);
        const isUnrelated = selectedUnitId !== null && !isConnected;

        lines.push(
          <PipelineSegment
            key={`${source.id}-${target.id}`}
            points={points}
            color={source.color}
            isConnected={isConnected}
            isIncoming={isIncoming}
            isOutgoing={isOutgoing}
            isUnrelated={isUnrelated}
            flowAnimation={flowAnimation}
          />
        );
      }
    });
  });

  return <>{lines}</>;
}
