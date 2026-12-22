import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

function ZeroAIHologram({ active, redEyes }) {
  const headRef = useRef();
  const particlesRef = useRef();

  const particlePositions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 0.45 + Math.random() * 0.12;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 0.85;
      arr[i * 3 + 1] = r * Math.cos(phi) * 1.15;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.9;
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (headRef.current) {
      headRef.current.position.y = 2.05 + Math.sin(t * 2) * 0.08;
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.25;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.35;
    }
  });

  if (!active) return null;

  return (
    <group position={[-5.5, 0, -3]}>
      <group ref={headRef} position={[0, 2.05, 0]}>
        {/* Luminous wireframe AI head */}
        <mesh>
          <sphereGeometry args={[0.42, 20, 20]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#00e5ff"
            emissiveIntensity={1.6}
            wireframe
            transparent
            opacity={0.65}
          />
        </mesh>

        {/* Swirling neural particles */}
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={particlePositions.length / 3}
              array={particlePositions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            color={redEyes ? '#f87171' : '#38bdf8'}
            size={0.032}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>

        {/* ZERO AI Eyes — flare crimson red with laser beams as in final.mp4 */}
        <mesh position={[-0.14, 0.06, 0.37]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial
            color={redEyes ? '#ff0000' : '#00f0ff'}
            emissive={redEyes ? '#ff1111' : '#00f0ff'}
            emissiveIntensity={4}
          />
        </mesh>
        <mesh position={[0.14, 0.06, 0.37]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial
            color={redEyes ? '#ff0000' : '#00f0ff'}
            emissive={redEyes ? '#ff1111' : '#00f0ff'}
            emissiveIntensity={4}
          />
        </mesh>

        {redEyes && (
          <>
            <mesh position={[-0.14, 0.02, 1.3]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.025, 1.9, 8]} />
              <meshBasicMaterial color="#ff2222" transparent opacity={0.65} />
            </mesh>
            <mesh position={[0.14, 0.02, 1.3]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.025, 1.9, 8]} />
              <meshBasicMaterial color="#ff2222" transparent opacity={0.65} />
            </mesh>
          </>
        )}
      </group>
      <pointLight position={[0, 2.1, 0.5]} color={redEyes ? '#ff2222' : '#00e5ff'} intensity={3.5} distance={7} />
    </group>
  );
}

function RedEyeAnomaly({ active, nearTarget }) {
  const entityRef = useRef();
  const ringRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (entityRef.current) {
      entityRef.current.position.y = 3.2 + Math.sin(t * 1.4) * 0.16;
      entityRef.current.rotation.y = Math.sin(t * 0.5) * 0.18;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.6;
    }
  });

  if (!active) return null;

  return (
    <group position={[0, 0, -43]}>
      <group ref={entityRef} position={[0, 3.2, 0]}>
        {/* Colossal Red/Orange Particle AI Head */}
        <mesh>
          <sphereGeometry args={[1.45, 24, 24]} />
          <meshStandardMaterial
            color="#ff3b1f"
            emissive="#ff1e00"
            emissiveIntensity={2.2}
            wireframe
            transparent
            opacity={0.75}
          />
        </mesh>
        {/* Glowing Crimson Eyes */}
        <mesh position={[-0.45, 0.2, 1.25]}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshStandardMaterial color="#ffffff" emissive="#ff0000" emissiveIntensity={6} />
        </mesh>
        <mesh position={[0.45, 0.2, 1.25]}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshStandardMaterial color="#ffffff" emissive="#ff0000" emissiveIntensity={6} />
        </mesh>
        {/* Halo Ring */}
        <mesh ref={ringRef}>
          <torusGeometry args={[2.15, 0.05, 12, 48]} />
          <meshStandardMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={3} />
        </mesh>
      </group>
      <pointLight position={[0, 3.4, 2]} color="#ff1a1a" intensity={8} distance={18} />
      {nearTarget === 'anomaly' && (
        <Text position={[0, 1.6, 2.2]} fontSize={0.26} color="#fca5a5" anchorX="center">
          [E] CONFRONT THE RED-EYE ANOMALY
        </Text>
      )}
    </group>
  );
}

function EnergyPortal({ active }) {
  const ring1 = useRef();
  const ring2 = useRef();
  const vortexRef = useRef();

  const vortexPoints = useMemo(() => {
    const count = 360;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 12;
      const r = 0.4 + (i / count) * 2.1;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.sin(a) * r;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 1.4;
    if (ring2.current) ring2.current.rotation.z -= delta * 1.9;
    if (vortexRef.current) vortexRef.current.rotation.z += delta * 2.5;
  });

  if (!active) return null;

  return (
    <group position={[0, 2.55, -51]}>
      <mesh ref={ring1}>
        <torusGeometry args={[2.45, 0.11, 16, 64]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={3.8} />
      </mesh>
      <mesh ref={ring2}>
        <torusGeometry args={[1.95, 0.09, 16, 64]} />
        <meshStandardMaterial color="#c026d3" emissive="#a855f7" emissiveIntensity={3.5} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.45, 0.06, 16, 48]} />
        <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={4.0} />
      </mesh>
      <mesh>
        <circleGeometry args={[1.85, 48]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.42} side={THREE.DoubleSide} />
      </mesh>
      <points ref={vortexRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={vortexPoints.length / 3}
            array={vortexPoints}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#e0f2fe"
          size={0.08}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <pointLight position={[0, 0, 2.5]} color="#a855f7" intensity={10} distance={20} />
      <pointLight position={[0, 0, 1]} color="#00f0ff" intensity={8} distance={14} />
      <Text position={[0, 2.95, 0]} fontSize={0.28} color="#e0f2fe" anchorX="center">
        WALK INTO THE PORTAL
      </Text>
    </group>
  );
}

export default function ZeroAndAnomaly({ chapter, nearTarget }) {
  return (
    <group>
      <ZeroAIHologram active={chapter >= 3 && chapter < 7} redEyes={chapter >= 3} />
      <RedEyeAnomaly active={chapter >= 5 && chapter < 7} nearTarget={nearTarget} />
      <EnergyPortal active={chapter >= 6 && chapter < 7} />
    </group>
  );
}
