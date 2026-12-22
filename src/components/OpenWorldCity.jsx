import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';

function NPCCharacter({ position, shirtColor, jacketColor, hairColor, name, near }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.02;
    }
  });

  return (
    <group position={position}>
      <group ref={ref}>
        {/* Legs */}
        <mesh castShadow position={[-0.1, 0.42, 0]}>
          <capsuleGeometry args={[0.07, 0.54, 6, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>
        <mesh castShadow position={[0.1, 0.42, 0]}>
          <capsuleGeometry args={[0.07, 0.54, 6, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>
        {/* Torso / Jacket */}
        <mesh castShadow position={[0, 1.08, 0]}>
          <boxGeometry args={[0.38, 0.54, 0.2]} />
          <meshStandardMaterial color={jacketColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.12, 0.105]}>
          <boxGeometry args={[0.14, 0.42, 0.02]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
        {/* Arms */}
        <mesh castShadow position={[-0.25, 1.05, 0]}>
          <capsuleGeometry args={[0.055, 0.42, 6, 10]} />
          <meshStandardMaterial color={jacketColor} />
        </mesh>
        <mesh castShadow position={[0.25, 1.05, 0]}>
          <capsuleGeometry args={[0.055, 0.42, 6, 10]} />
          <meshStandardMaterial color={jacketColor} />
        </mesh>
        {/* Head & Hair */}
        <mesh castShadow position={[0, 1.54, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#e6b89c" roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, 1.62, -0.01]} scale={[1.05, 0.72, 1.05]}>
          <sphereGeometry args={[0.12, 14, 12]} />
          <meshStandardMaterial color={hairColor} roughness={0.75} />
        </mesh>
      </group>
      <Text position={[0, 1.95, 0]} fontSize={0.18} color="#fde047" anchorX="center">
        {near ? `[E] TALK TO ${name}` : name}
      </Text>
    </group>
  );
}

function GroundTraffic() {
  const carsRef = useRef();
  const vehicles = useMemo(
    () => [
      { x: -24, z: 36.2, speed: 7.5, color: '#3b82f6' },
      { x: 18, z: 39.8, speed: -8.2, color: '#ef4444' },
      { x: 4, z: 36.2, speed: 6.8, color: '#facc15' },
      { x: -12, z: 39.8, speed: -7.0, color: '#22c55e' },
    ],
    []
  );

  useFrame((_, delta) => {
    if (!carsRef.current) return;
    carsRef.current.children.forEach((car, i) => {
      const v = vehicles[i];
      car.position.x += v.speed * delta;
      if (car.position.x > 34) car.position.x = -34;
      if (car.position.x < -34) car.position.x = 34;
    });
  });

  return (
    <group ref={carsRef}>
      {vehicles.map((v, idx) => (
        <group key={idx} position={[v.x, 0.45, v.z]}>
          <mesh castShadow>
            <boxGeometry args={[2.6, 0.65, 1.25]} />
            <meshStandardMaterial color={v.color} roughness={0.25} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[1.4, 0.42, 1.05]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.7} metalness={0.9} />
          </mesh>
          {/* Headlights */}
          <mesh position={[v.speed > 0 ? 1.32 : -1.32, 0, 0]}>
            <boxGeometry args={[0.06, 0.2, 0.95]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={2.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function OpenWorldCity({ nearTarget }) {
  const trees = useMemo(
    () => [
      [-11, 0, 22],
      [-11, 0, 31],
      [11, 0, 22],
      [11, 0, 31],
      [-16, 0, 26],
      [16, 0, 26],
    ],
    []
  );

  return (
    <group>
      {/* Explorable Plaza & Avenue Colliders (z: 18 to 46, x: -35 to 35) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[35, 0.25, 14]} position={[0, -0.25, 32]} />
        {/* Shop & Building Colliders */}
        <CuboidCollider args={[4.5, 4, 4.5]} position={[-22, 4, 24]} />
        <CuboidCollider args={[4.5, 4, 4.5]} position={[22, 4, 24]} />
        <CuboidCollider args={[5, 5, 4]} position={[-22, 5, 46]} />
        <CuboidCollider args={[5, 5, 4]} position={[22, 5, 46]} />
      </RigidBody>

      {/* Plaza Sidewalk Base */}
      <mesh receiveShadow position={[0, -0.05, 26]}>
        <boxGeometry args={[70, 0.1, 18]} />
        <meshStandardMaterial color="#64748b" roughness={0.65} />
      </mesh>

      {/* Lush Green Park Lawns */}
      <mesh receiveShadow position={[-10.5, 0.01, 26.5]}>
        <boxGeometry args={[9, 0.06, 12]} />
        <meshStandardMaterial color="#22c55e" roughness={0.85} />
      </mesh>
      <mesh receiveShadow position={[10.5, 0.01, 26.5]}>
        <boxGeometry args={[9, 0.06, 12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.85} />
      </mesh>

      {/* Central Glowing Water Fountain */}
      <group position={[0, 0, 26.5]}>
        <mesh receiveShadow position={[0, 0.35, 0]}>
          <cylinderGeometry args={[2.4, 2.6, 0.7, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.15, 24]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.1} roughness={0.1} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.25, 0.45, 1.6, 12]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={1.4} transparent opacity={0.8} />
        </mesh>
        <pointLight position={[0, 2.2, 0]} color="#38bdf8" intensity={4} distance={12} />
      </group>

      {/* Park Trees */}
      {trees.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh castShadow position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.18, 0.24, 2.2, 8]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, 2.7, 0]}>
            <sphereGeometry args={[1.15, 12, 12]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#16a34a' : '#22c55e'} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Avenue Road & Crosswalk (z: 34 to 42) */}
      <mesh receiveShadow position={[0, -0.02, 38]}>
        <boxGeometry args={[70, 0.08, 8.5]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.03, 38]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 0.22]} />
        <meshStandardMaterial color="#facc15" emissive="#fbbf24" emissiveIntensity={0.8} />
      </mesh>
      {[-2.4, -1.2, 0, 1.2, 2.4].map((x, idx) => (
        <mesh key={idx} position={[x, 0.03, 38]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.65, 7.2]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      ))}

      <GroundTraffic />

      {/* Commercial Shops & Residential Apartments */}
      {/* Left: NEO CAFE */}
      <group position={[-22, 0, 24]}>
        <mesh castShadow receiveShadow position={[0, 3.5, 0]}>
          <boxGeometry args={[8.5, 7, 8.5]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
        <mesh position={[4.3, 2.6, 0]}>
          <boxGeometry args={[0.8, 0.35, 6.5]} />
          <meshStandardMaterial color="#ea580c" emissive="#f97316" emissiveIntensity={0.7} />
        </mesh>
        <Text position={[4.4, 5.2, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.7} color="#fb923c" anchorX="center">
          NEO CAFE 2045
        </Text>
      </group>

      {/* Right: CYBER TECH SHOP */}
      <group position={[22, 0, 24]}>
        <mesh castShadow receiveShadow position={[0, 3.5, 0]}>
          <boxGeometry args={[8.5, 7, 8.5]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
        </mesh>
        <mesh position={[-4.3, 2.6, 0]}>
          <boxGeometry args={[0.8, 0.35, 6.5]} />
          <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={1.1} />
        </mesh>
        <Text position={[-4.4, 5.2, 0]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.7} color="#00f0ff" anchorX="center">
          CYBER TECH
        </Text>
      </group>

      {/* South Residential Towers */}
      <group position={[-20, 0, 46]}>
        <mesh castShadow position={[0, 8, 0]}>
          <boxGeometry args={[10, 16, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.5} />
        </mesh>
        <mesh position={[0, 8, -4.05]}>
          <boxGeometry args={[7, 12, 0.1]} />
          <meshStandardMaterial color="#facc15" emissive="#fbbf24" emissiveIntensity={0.9} />
        </mesh>
      </group>
      <group position={[20, 0, 46]}>
        <mesh castShadow position={[0, 9, 0]}>
          <boxGeometry args={[10, 18, 8]} />
          <meshStandardMaterial color="#64748b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 9, -4.05]}>
          <boxGeometry args={[7, 14, 0.1]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.0} />
        </mesh>
      </group>

      {/* Interactive Secondary NPCs with Unique Voices */}
      <NPCCharacter
        position={[-4.5, 0, 25]}
        jacketColor="#0f766e"
        shirtColor="#f8fafc"
        hairColor="#451a03"
        name="DR. MAYA"
        near={nearTarget === 'npcMaya'}
      />
      <NPCCharacter
        position={[6.2, 0, 23]}
        jacketColor="#b45309"
        shirtColor="#1e293b"
        hairColor="#1c1917"
        name="MARCUS"
        near={nearTarget === 'npcCitizen'}
      />
    </group>
  );
}
