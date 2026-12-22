import React, { useMemo } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';

/**
 * Chapter 7: VIRTUAL_LAB_07
 * Matches final.mp4: Alex inside central glass containment pod,
 * surrounded by rows of identical simulation pods.
 */
export default function VirtualLab07({ active }) {
  const pods = useMemo(() => {
    const arr = [];
    for (let gx = -2; gx <= 2; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        if (gx === 0 && gz === 0) continue;
        arr.push([50 + gx * 4.5, 0, gz * 4.5]);
      }
    }
    return arr;
  }, []);

  if (!active) return null;

  return (
    <group>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[15, 0.25, 15]} position={[50, -0.25, 0]} />
      </RigidBody>

      {/* Lab Floor */}
      <mesh receiveShadow position={[50, -0.05, 0]}>
        <boxGeometry args={[30, 0.1, 30]} />
        <meshStandardMaterial color="#0b111d" roughness={0.25} metalness={0.8} />
      </mesh>

      {/* Central Containment Pod around Alex [50, 0, 0] */}
      <group position={[50, 0, 0]}>
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[1.45, 1.45, 3.6, 28, 1, true]} />
          <meshStandardMaterial
            color="#bae6fd"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.9}
          />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.2, 28]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} />
        </mesh>
        <pointLight position={[0, 3.2, 0]} color="#fbbf24" intensity={7} distance={16} />
        <pointLight position={[3, 2.4, 3]} color="#38bdf8" intensity={5} distance={16} />
        <pointLight position={[-3, 2.4, -3]} color="#ef4444" intensity={5} distance={16} />

        {/* Floating Simulation HUD from video */}
        <Text position={[0, 2.75, -1.55]} fontSize={0.22} color="#38bdf8" anchorX="center">
          SUBJECT: ALEX - AI SIMULATION 01
        </Text>
        <Text position={[0, 2.42, -1.55]} fontSize={0.18} color="#f87171" anchorX="center">
          STATUS: TERMINATION PHASE | ENVIRONMENT: VIRTUAL_LAB_07
        </Text>
      </group>

      {/* Surrounding Simulation Pods */}
      {pods.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[0.95, 0.95, 3.4, 16, 1, true]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.18} />
          </mesh>
          {/* Silhouette of another subject inside */}
          <mesh position={[0, 1.2, 0]}>
            <capsuleGeometry args={[0.25, 1.1, 4, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 3.45, 0]}>
            <cylinderGeometry args={[1.05, 1.05, 0.16, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
