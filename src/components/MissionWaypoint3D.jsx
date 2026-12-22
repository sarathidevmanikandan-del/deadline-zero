import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Visible 3D GPS Waypoint Beam & Floating Diamond Marker
 */
export default function MissionWaypoint3D({ target, color = '#00f0ff', visible = true }) {
  const diamondRef = useRef();
  const ringRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (diamondRef.current) {
      diamondRef.current.rotation.y += delta * 2.2;
      diamondRef.current.position.y = 2.4 + Math.sin(t * 3) * 0.22;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 1.5;
      const s = 1 + Math.sin(t * 4) * 0.12;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  if (!visible || !target) return null;

  return (
    <group position={[target[0], 0, target[2]]}>
      {/* Vertical glowing beacon beam */}
      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.08, 0.25, 9, 16, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Floating rotating diamond */}
      <mesh ref={diamondRef} position={[0, 2.4, 0]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.8}
        />
      </mesh>

      {/* Ground target ring */}
      <mesh ref={ringRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.65, 0.88, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      <pointLight position={[0, 1.5, 0]} color={color} intensity={2.5} distance={7} />
    </group>
  );
}
