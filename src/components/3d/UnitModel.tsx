import { Box, Cylinder, Sphere, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { UnitData } from '../../lib/refineryData';
import { useRefineryStore } from '../../store';

interface Props {
  data: UnitData;
}

export function UnitModel({ data }: Props) {
  const { 
    selectedUnitId, 
    hoveredUnitId, 
    setSelectedUnitId, 
    setHoveredUnitId, 
    explodedView, 
    spacingScale,
    labelMode 
  } = useRefineryStore();
  const group = useRef<THREE.Group>(null);

  const isSelected = selectedUnitId === data.id;
  const isHovered = hoveredUnitId === data.id;
  const isExplodedActive = explodedView && selectedUnitId !== null;

  const color = useMemo(() => new THREE.Color(data.color), [data.color]);
  const emissive = useMemo(() => (isSelected || isHovered) ? color.clone().multiplyScalar(0.5) : new THREE.Color(0x000000), [isSelected, isHovered, color]);

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color,
      emissive,
      metalness: 0.6,
      roughness: 0.4,
      transparent: true,
      opacity: isExplodedActive && !isSelected ? 0.15 : 1.0,
    });
  }, [color, emissive, isExplodedActive, isSelected]);

  useFrame((state, delta) => {
    if (group.current) {
      const targetX = data.position[0] * spacingScale;
      // When explodedView is active, lift the selected unit up high, push others slightly down.
      const targetY = data.position[1] + (isExplodedActive ? (isSelected ? 20 : -5) : 0);
      const targetZ = data.position[2] * spacingScale;

      group.current.position.x += (targetX - group.current.position.x) * delta * 5;
      group.current.position.y += (targetY - group.current.position.y) * delta * 5;
      group.current.position.z += (targetZ - group.current.position.z) * delta * 5;
    }
  });

  const explodeOffset = explodedView && isSelected ? 2 : 0;

  const getLabel = () => {
    switch (labelMode) {
      case 'tag': return data.tag;
      case 'short': {
        const match = data.name.match(/\((.*?)\)/);
        return match ? match[1] : data.tag;
      }
      case 'full': return data.name;
      default: return '';
    }
  };

  const labelText = getLabel();
  const isLabelVisible = labelMode !== 'none' || isSelected || isHovered;

  const renderGeometry = () => {
    switch (data.type) {
      case 'HORIZONTAL_VESSEL':
        return (
          <group position={[0, 1.5, 0]}>
            <Cylinder args={[1.5, 1.5, 6, 32]} rotation={[0, 0, Math.PI / 2]} material={material}>
              <Sphere args={[1.5, 32, 16]} position={[0, 3, 0]} material={material} />
              <Sphere args={[1.5, 32, 16]} position={[0, -3, 0]} material={material} />
            </Cylinder>
            {/* Supports */}
            <Box args={[0.5, 1.5, 2]} position={[-2, -1.5, 0]} material={new THREE.MeshStandardMaterial({color: 'gray'})} />
            <Box args={[0.5, 1.5, 2]} position={[2, -1.5, 0]} material={new THREE.MeshStandardMaterial({color: 'gray'})} />
          </group>
        );
      case 'EXCHANGER_TRAIN':
        return (
          <group position={[0, 1, 0]}>
            <Cylinder args={[0.8, 0.8, 4, 16]} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 1.5]} material={material} />
            <Cylinder args={[0.8, 0.8, 4, 16]} rotation={[0, 0, Math.PI / 2]} position={[0, Math.min(explodeOffset, 1.5), 0]} material={material} />
            <Cylinder args={[0.8, 0.8, 4, 16]} rotation={[0, 0, Math.PI / 2]} position={[0, Math.min(explodeOffset, 3), -1.5]} material={material} />
          </group>
        );
      case 'FURNACE':
        return (
          <group position={[0, 2, 0]}>
            <Box args={[5, 4, 3]} material={material} />
            <Cylinder args={[0.4, 0.4, 8, 16]} position={[0, 4 + explodeOffset, 0]} material={material} />
          </group>
        );
      case 'TALL_COLUMN':
        return (
          <group position={[0, 6, 0]}>
            <Cylinder args={[1.5, 1.5, 12, 32]} material={material} />
            {/* Some rings */}
            <Cylinder args={[1.6, 1.6, 0.2, 32]} position={[0, -2, 0]} material={new THREE.MeshStandardMaterial({color: 'darkgray'})} />
            <Cylinder args={[1.6, 1.6, 0.2, 32]} position={[0, 2, 0]} material={new THREE.MeshStandardMaterial({color: 'darkgray'})} />
            <Cylinder args={[1.6, 1.6, 0.2, 32]} position={[0, 4 + explodeOffset, 0]} material={new THREE.MeshStandardMaterial({color: 'darkgray'})} />
          </group>
        );
      case 'FAT_COLUMN':
        return (
          <group position={[0, 4, 0]}>
            <Cylinder args={[3, 3, 8, 32]} material={material} />
            <Box args={[7, 1, 7]} position={[0, -3.5, 0]} material={new THREE.MeshStandardMaterial({color: 'gray'})} />
          </group>
        );
      case 'FCC':
        return (
          <group position={[0, 4, 0]}>
            {/* Regenerator */}
            <Cylinder args={[3, 3, 7, 32]} position={[-2, 0, 0]} material={new THREE.MeshStandardMaterial({color: '#e74c3c'})} />
            {/* Riser */}
            <Cylinder args={[0.8, 0.8, 10, 16]} position={[2, 1 + explodeOffset, 0]} material={new THREE.MeshStandardMaterial({color: 'silver'})} />
            {/* Connection pipe */}
            <Cylinder args={[0.6, 0.6, 4, 16]} rotation={[0, 0, Math.PI/4]} position={[0, 2, 0]} material={new THREE.MeshStandardMaterial({color: 'gray'})} />
          </group>
        );
      case 'REACTOR_GROUP':
        return (
          <group position={[0, 3, 0]}>
            <Cylinder args={[1.2, 1.2, 6, 32]} position={[-2.5, 0, 0]} material={material}>
              <Sphere args={[1.2, 32, 16]} position={[0, 3, 0]} material={material} />
              <Sphere args={[1.2, 32, 16]} position={[0, -3, 0]} material={material} />
            </Cylinder>
            <Cylinder args={[1.2, 1.2, 6, 32]} position={[0, 0, explodeOffset]} material={material}>
              <Sphere args={[1.2, 32, 16]} position={[0, 3, 0]} material={material} />
              <Sphere args={[1.2, 32, 16]} position={[0, -3, 0]} material={material} />
            </Cylinder>
            <Cylinder args={[1.2, 1.2, 6, 32]} position={[2.5, 0, 0]} material={material}>
              <Sphere args={[1.2, 32, 16]} position={[0, 3, 0]} material={material} />
              <Sphere args={[1.2, 32, 16]} position={[0, -3, 0]} material={material} />
            </Cylinder>
          </group>
        );
      case 'TANK_FARM':
        return (
          <group position={[0, 1.5, 0]}>
            <Cylinder args={[3, 3, 3, 32]} position={[-3, 0, -3]} material={material} />
            <Cylinder args={[3, 3, 3, 32]} position={[3, 0, -3]} material={material} />
            <Cylinder args={[3, 3, 3, 32]} position={[-3, 0, 3]} material={material} />
            <Cylinder args={[3, 3, 3, 32]} position={[3, Math.min(explodeOffset, 2), 3]} material={material} />
          </group>
        );
      default:
        return <Box args={[3, 3, 3]} position={[0, 1.5, 0]} material={material} />;
    }
  };

  return (
    <group 
      ref={group}
      position={[data.position[0] * spacingScale, data.position[1], data.position[2] * spacingScale]}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedUnitId(data.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredUnitId(data.id);
      }}
      onPointerOut={() => setHoveredUnitId(null)}
    >
      {renderGeometry()}
      {/* Label */}
      <Text
        position={[0, isSelected || isHovered ? 16 : 14, 0]}
        fontSize={isSelected || isHovered ? 2.2 : 1.2}
        color={data.color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.12}
        outlineColor="black"
        visible={isLabelVisible && labelText !== ''}
      >
        {(labelMode === 'full' && (isSelected || isHovered)) ? `${data.tag} | ${labelText}` : labelText}
      </Text>
    </group>
  );
}
