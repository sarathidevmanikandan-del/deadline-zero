import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

function SkyDome({ chapter }) {
  const topColor = chapter >= 5 && chapter < 7 ? '#4c0519' : '#1e3a8a';
  const midColor = chapter >= 5 && chapter < 7 ? '#9a3412' : '#6d28d9';
  const botColor = chapter >= 5 && chapter < 7 ? '#dc2626' : '#db2777';

  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(topColor) },
      uMid: { value: new THREE.Color(midColor) },
      uBot: { value: new THREE.Color(botColor) },
    }),
    [topColor, midColor, botColor]
  );

  return (
    <mesh scale={[180, 180, 180]}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uBot;
          varying vec3 vPos;
          void main() {
            float h = clamp(vPos.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 col = mix(uBot, uMid, smoothstep(0.35, 0.62, h));
            col = mix(col, uTop, smoothstep(0.62, 0.95, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

function GreenPlanter({ position }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.38, 0.3, 0.64, 14]} />
        <meshStandardMaterial color="#9a3412" roughness={0.65} />
      </mesh>
      <mesh castShadow position={[0, 0.88, 0]}>
        <sphereGeometry args={[0.45, 12, 12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0.18, 1.15, 0.1]}>
        <sphereGeometry args={[0.32, 10, 10]} />
        <meshStandardMaterial color="#22c55e" roughness={0.75} />
      </mesh>
    </group>
  );
}

function FlyingTraffic() {
  const groupRef = useRef();
  const cars = useMemo(
    () => [
      { x: -12, y: 6, z: 24, speed: 9, color: '#00f0ff' },
      { x: 14, y: 9, z: -12, speed: -11, color: '#f472b6' },
      { x: -16, y: 12, z: -24, speed: 13, color: '#facc15' },
      { x: 10, y: 4, z: 18, speed: -8, color: '#fb923c' },
    ],
    []
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((mesh, i) => {
      const c = cars[i];
      mesh.position.x += c.speed * delta;
      if (mesh.position.x > 34) mesh.position.x = -34;
      if (mesh.position.x < -34) mesh.position.x = 34;
    });
  });

  return (
    <group ref={groupRef}>
      {cars.map((c, idx) => (
        <mesh key={idx} position={[c.x, c.y, c.z]}>
          <boxGeometry args={[1.8, 0.45, 0.85]} />
          <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={2.2} />
        </mesh>
      ))}
    </group>
  );
}

function HoloWhale() {
  const whaleRef = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.22;
    if (whaleRef.current) {
      whaleRef.current.position.x = Math.sin(t) * 28;
      whaleRef.current.position.z = -18 + Math.cos(t) * 14;
      whaleRef.current.position.y = 14 + Math.sin(t * 2.5) * 1.8;
      whaleRef.current.rotation.y = Math.atan2(Math.cos(t) * 28, -Math.sin(t) * 14);
    }
  });
  return (
    <group ref={whaleRef} position={[0, 14, -20]}>
      <mesh>
        <capsuleGeometry args={[1.3, 6.5, 8, 16]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00e5ff"
          emissiveIntensity={2.4}
          transparent
          opacity={0.55}
          wireframe
        />
      </mesh>
      <mesh position={[0, 0, -4.2]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[3.4, 0.25, 1.8]} />
        <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={2.2} transparent opacity={0.6} />
      </mesh>
      <mesh position={[0, 1.1, 0.5]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.25, 1.8, 1.4]} />
        <meshStandardMaterial color="#a855f7" emissive="#c084fc" emissiveIntensity={2.0} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function RainField() {
  const rainRef = useRef();
  const count = 650;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 52;
      arr[i * 3 + 1] = Math.random() * 24;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 52;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!rainRef.current) return;
    const attr = rainRef.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) - delta * 17;
      if (y < 0) y = 24;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={rainRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#7dd3fc" size={0.08} transparent opacity={0.35} />
    </points>
  );
}

function HolographicClock({ active, timeRemaining }) {
  const outerRef = useRef();
  const innerRef = useRef();
  const handRef = useRef();

  useFrame((_, delta) => {
    if (outerRef.current) outerRef.current.rotation.z += delta * (active ? 0.45 : 0.1);
    if (innerRef.current) innerRef.current.rotation.z -= delta * (active ? 0.75 : 0.15);
    if (handRef.current) handRef.current.rotation.z = -(1 - timeRemaining / 300) * Math.PI * 2;
  });

  if (!active) return null;

  return (
    <group position={[0, 4.4, -9.5]}>
      <mesh ref={outerRef}>
        <torusGeometry args={[2.1, 0.06, 12, 48]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={2.5} />
      </mesh>
      <mesh ref={innerRef}>
        <torusGeometry args={[1.55, 0.045, 12, 40]} />
        <meshStandardMaterial color="#ff3b3b" emissive="#ff2222" emissiveIntensity={2.8} />
      </mesh>
      <group ref={handRef}>
        <mesh position={[0, 0.65, 0.05]}>
          <boxGeometry args={[0.07, 1.3, 0.04]} />
          <meshStandardMaterial color="#ffffff" emissive="#fb923c" emissiveIntensity={3} />
        </mesh>
      </group>
      <Text position={[0, -0.35, 0.1]} fontSize={0.42} color="#fca5a5" anchorX="center" anchorY="middle">
        {`${String(Math.floor(timeRemaining / 60)).padStart(2, '0')}:${String(timeRemaining % 60).padStart(2, '0')}`}
      </Text>
    </group>
  );
}

export default function World2045({
  chapter,
  timeRemaining,
  overrides,
  lightsFlicker,
  doorOpen,
}) {
  const isRedAlert = chapter >= 2 && chapter !== 6;
  const screenColor =
    chapter === 1
      ? '#00e5ff'
      : overrides.alpha && overrides.beta && overrides.gamma
      ? '#22c55e'
      : '#ef4444';

  const skyscrapers = useMemo(
    () => [
      [-26, 18, -18, 7, 36, 7, '#00f0ff', '#fde047'],
      [-22, 24, -4, 6, 48, 6, '#a855f7', '#38bdf8'],
      [-28, 15, 12, 8, 30, 8, '#ec4899', '#fb923c'],
      [26, 20, -16, 7, 40, 7, '#38bdf8', '#fde047'],
      [22, 27, -2, 6, 54, 6, '#c026d3', '#00f0ff'],
      [28, 16, 14, 8, 32, 8, '#fb923c', '#f472b6'],
      [-14, 22, -36, 8, 44, 8, '#818cf8', '#22d3ee'],
      [14, 25, -38, 8, 50, 8, '#00e5ff', '#a855f7'],
      [0, 28, 34, 12, 56, 10, '#a855f7', '#fb923c'],
    ],
    []
  );

  const monitorAngles = [-0.55, -0.2, 0.2, 0.55];

  return (
    <group>
      <SkyDome chapter={chapter} />
      <FlyingTraffic />

      {/* Lower Boulevard Road & Sidewalks below Sky-Bridge */}
      <mesh position={[0, -6.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0, -6.45, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[0, -6.42, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.35, 120]} />
        <meshStandardMaterial color="#facc15" emissive="#fbbf24" emissiveIntensity={1.6} />
      </mesh>

      {/* 2045 Full-Colour Cyberpunk Skyline with Illuminated Windows */}
      {skyscrapers.map(([x, y, z, w, h, d, neonColor, winColor], idx) => (
        <group key={idx} position={[x, y - 10, z]}>
          <mesh>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0, d / 2 + 0.05]}>
            <boxGeometry args={[0.32, h * 0.88, 0.06]} />
            <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={2.2} />
          </mesh>
          {/* Colourful illuminated window bands */}
          {[-0.32, -0.16, 0, 0.16, 0.32].map((wy, wi) => (
            <mesh key={wi} position={[0, wy * h, d / 2 + 0.04]}>
              <boxGeometry args={[w * 0.72, 0.45, 0.04]} />
              <meshStandardMaterial
                color={wi % 2 === 0 ? winColor : neonColor}
                emissive={wi % 2 === 0 ? winColor : neonColor}
                emissiveIntensity={1.4}
              />
            </mesh>
          ))}
          <mesh position={[0, h / 2 + 0.15, 0]}>
            <boxGeometry args={[w * 0.8, 0.2, d * 0.8]} />
            <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* City Atmospheric Colour Lights */}
      <pointLight position={[-15, 12, 10]} color="#a855f7" intensity={10} distance={55} />
      <pointLight position={[15, 12, -10]} color="#00f0ff" intensity={10} distance={55} />
      <pointLight position={[0, 16, 20]} color="#3b82f6" intensity={8} distance={50} />

      <HoloWhale />
      <RainField />

      {/* Main Floor & Wall Colliders */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[3.5, 0.25, 6]} position={[0, -0.25, 12]} />
        <CuboidCollider args={[10, 0.25, 8]} position={[0, -0.25, -2]} />
        <CuboidCollider args={[8, 0.25, 23]} position={[0, -0.25, -33]} />

        <CuboidCollider args={[0.3, 3.5, 8]} position={[-10, 3.5, -2]} />
        <CuboidCollider args={[0.3, 3.5, 8]} position={[10, 3.5, -2]} />
        <CuboidCollider args={[3.9, 3.5, 0.3]} position={[-6.1, 3.5, 6]} />
        <CuboidCollider args={[3.9, 3.5, 0.3]} position={[6.1, 3.5, 6]} />
        {!doorOpen && <CuboidCollider args={[2.2, 2.5, 0.2]} position={[0, 2.5, 6]} />}

        <CuboidCollider args={[3.8, 3.5, 0.3]} position={[-6.2, 3.5, -10]} />
        <CuboidCollider args={[3.8, 3.5, 0.3]} position={[6.2, 3.5, -10]} />

        <CuboidCollider args={[0.3, 3.5, 12]} position={[-3.5, 3.5, -22]} />
        <CuboidCollider args={[0.3, 3.5, 12]} position={[3.5, 3.5, -22]} />

        <CuboidCollider args={[0.3, 4, 10]} position={[-8, 4, -44]} />
        <CuboidCollider args={[0.3, 4, 10]} position={[8, 4, -44]} />
        <CuboidCollider args={[8, 4, 0.3]} position={[0, 4, -54.5]} />

        <CuboidCollider args={[1.9, 0.45, 0.7]} position={[0, 0.45, -2.5]} />
        <CuboidCollider args={[1.1, 0.5, 1.1]} position={[-5.5, 0.5, -3]} />
      </RigidBody>

      {/* Sky-Bridge Visuals + Warm Yellow/Orange Street Lights + Green Planters */}
      <mesh receiveShadow position={[0, -0.05, 12]}>
        <boxGeometry args={[7, 0.1, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.5} />
      </mesh>
      <GreenPlanter position={[-2.7, 0, 15.8]} />
      <GreenPlanter position={[2.7, 0, 15.8]} />
      <GreenPlanter position={[-2.7, 0, 7.8]} />
      <GreenPlanter position={[2.7, 0, 7.8]} />
      {[-3.3, 3.3].map((x, i) => (
        <mesh key={i} position={[x, 0.55, 12]}>
          <boxGeometry args={[0.1, 1.1, 12]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.38} />
        </mesh>
      ))}
      <mesh position={[-3.3, 1.1, 12]}>
        <boxGeometry args={[0.08, 0.06, 12]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[3.3, 1.1, 12]}>
        <boxGeometry args={[0.08, 0.06, 12]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.6} />
      </mesh>

      {/* Warm Yellow & Orange Street Lamps along Sky-Bridge */}
      {[15, 10.5].map((zPos, idx) => (
        <group key={idx}>
          {[-3.1, 3.1].map((xPos, j) => (
            <group key={j} position={[xPos, 0, zPos]}>
              <mesh position={[0, 1.8, 0]}>
                <cylinderGeometry args={[0.05, 0.07, 3.6, 8]} />
                <meshStandardMaterial color="#475569" metalness={0.8} />
              </mesh>
              <mesh position={[0, 3.65, 0]}>
                <sphereGeometry args={[0.18, 12, 12]} />
                <meshStandardMaterial color="#fde047" emissive="#fb923c" emissiveIntensity={3.2} />
              </mesh>
              <pointLight position={[0, 3.5, 0]} color="#fbbf24" intensity={4} distance={10} />
            </group>
          ))}
        </group>
      ))}

      {/* Office Floor & Ceiling (Realistic Slate & Warm Orange + Blue Interior Lighting) */}
      <mesh receiveShadow position={[0, -0.05, -2]}>
        <boxGeometry args={[20, 0.1, 16]} />
        <meshStandardMaterial color="#2b384e" roughness={0.26} metalness={0.45} />
      </mesh>
      <GreenPlanter position={[-8.6, 0, 4.4]} />
      <GreenPlanter position={[8.6, 0, 4.4]} />
      <GreenPlanter position={[8.6, 0, -8.2]} />
      <mesh position={[0, 6.8, -2]}>
        <boxGeometry args={[20, 0.2, 16]} />
        <meshStandardMaterial color="#172033" roughness={0.7} />
      </mesh>
      <pointLight position={[0, 5.5, 1]} color="#fb923c" intensity={4.5} distance={16} />
      <pointLight position={[-5, 5.2, -3]} color="#38bdf8" intensity={4.5} distance={14} />
      <pointLight position={[5, 5.2, -3]} color="#fb923c" intensity={3.5} distance={14} />

      {/* Office Glass Windows & Frames */}
      {[-10, 10].map((x, i) => (
        <mesh key={i} position={[x, 3.4, -2]}>
          <boxGeometry args={[0.12, 6.8, 16]} />
          <meshStandardMaterial color="#1d4ed8" transparent opacity={0.22} roughness={0.1} metalness={0.85} />
        </mesh>
      ))}
      {[-6.1, 6.1].map((x, i) => (
        <mesh key={i} position={[x, 3.4, 6]}>
          <boxGeometry args={[7.8, 6.8, 0.15]} />
          <meshStandardMaterial color="#1e3a8a" transparent opacity={0.32} roughness={0.15} metalness={0.8} />
        </mesh>
      ))}

      {/* Interactive Glass Entrance Door at z = 6 */}
      <group position={[doorOpen ? -2.6 : 0, 1.65, 6]}>
        <mesh>
          <boxGeometry args={[4.2, 3.3, 0.12]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.35} roughness={0.1} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[4.25, 0.08, 0.05]} />
          <meshStandardMaterial color={doorOpen ? '#22c55e' : '#facc15'} emissive={doorOpen ? '#22c55e' : '#fb923c'} emissiveIntensity={2} />
        </mesh>
      </group>
      <mesh position={[0, 3.35, 6]}>
        <boxGeometry args={[4.6, 0.18, 0.28]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.8} />
      </mesh>

      {/* Back office walls */}
      {[-6.2, 6.2].map((x, i) => (
        <mesh key={i} position={[x, 3.4, -10]}>
          <boxGeometry args={[7.6, 6.8, 0.25]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.5} />
        </mesh>
      ))}

      {/* Curved Multi-Monitor Workstation with Warm Natural Oak Desk */}
      <group position={[0, 0, -2.5]}>
        <mesh castShadow receiveShadow position={[0, 0.78, 0]}>
          <boxGeometry args={[3.8, 0.08, 1.3]} />
          <meshStandardMaterial color="#92400e" roughness={0.38} metalness={0.15} />
        </mesh>
        <mesh position={[-1.6, 0.38, 0]}>
          <boxGeometry args={[0.15, 0.76, 1.0]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} />
        </mesh>
        <mesh position={[1.6, 0.38, 0]}>
          <boxGeometry args={[0.15, 0.76, 1.0]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} />
        </mesh>

        {monitorAngles.map((ang, idx) => (
          <group
            key={idx}
            position={[Math.sin(ang) * 1.45, 1.35, -0.35 + Math.cos(ang) * 0.25]}
            rotation={[0, -ang, 0]}
          >
            <mesh>
              <boxGeometry args={[0.92, 0.62, 0.04]} />
              <meshStandardMaterial color="#1e293b" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.025]}>
              <planeGeometry args={[0.86, 0.56]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? screenColor : chapter === 1 ? '#22c55e' : screenColor}
                emissive={idx % 2 === 0 ? screenColor : chapter === 1 ? '#10b981' : screenColor}
                emissiveIntensity={lightsFlicker ? 0.35 : 1.9}
              />
            </mesh>
          </group>
        ))}

        {/* Coffee cups */}
        <mesh position={[1.2, 0.88, 0.3]}>
          <cylinderGeometry args={[0.055, 0.045, 0.14, 12]} />
          <meshStandardMaterial color="#f5f5f4" roughness={0.35} />
        </mesh>
        <mesh position={[1.38, 0.88, 0.18]}>
          <cylinderGeometry args={[0.055, 0.045, 0.14, 12]} />
          <meshStandardMaterial color="#fb923c" roughness={0.35} />
        </mesh>

        {/* Office Chair */}
        <group position={[0, 0, 0.95]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.56, 0.08, 0.54]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.88, 0.24]}>
            <boxGeometry args={[0.52, 0.78, 0.08]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.44, 10]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Giant Wall Holographic Clock */}
      <HolographicClock active={chapter >= 2 && chapter < 7} timeRemaining={timeRemaining} />

      {/* Holographic Console Table */}
      <group position={[-5.5, 0, -3]}>
        <mesh castShadow receiveShadow position={[0, 0.48, 0]}>
          <cylinderGeometry args={[1.05, 0.85, 0.96, 24]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.3} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.95, 32]} />
          <meshStandardMaterial
            color={isRedAlert ? '#ef4444' : '#00f0ff'}
            emissive={isRedAlert ? '#ef4444' : '#00f0ff'}
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>

      {/* Server & Subject Archive Corridor (z: -10 to -34) */}
      <mesh receiveShadow position={[0, -0.05, -22]}>
        <boxGeometry args={[7, 0.1, 24]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.25} metalness={0.7} />
      </mesh>
      <mesh position={[0, 6.2, -22]}>
        <boxGeometry args={[7, 0.2, 24]} />
        <meshStandardMaterial color="#172554" />
      </mesh>
      {[-3.4, 3.4].map((x, idx) => (
        <mesh key={idx} position={[x, 3.1, -22]}>
          <boxGeometry args={[0.2, 6.2, 24]} />
          <meshStandardMaterial color="#2e1065" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      <pointLight position={[0, 4.8, -18]} color="#38bdf8" intensity={5} distance={16} />
      <pointLight position={[0, 4.8, -28]} color="#a855f7" intensity={5} distance={16} />

      {[-14, -20, -26, -31].map((zPos, i) => (
        <group key={i}>
          <mesh position={[-2.6, 1.7, zPos]}>
            <sphereGeometry args={[0.35, 16, 16]} />
            <meshStandardMaterial
              color={chapter >= 5 ? '#fb923c' : '#00f0ff'}
              emissive={chapter >= 5 ? '#ef4444' : '#00f0ff'}
              emissiveIntensity={1.9}
              wireframe
            />
          </mesh>
          <mesh position={[2.6, 1.7, zPos]}>
            <sphereGeometry args={[0.35, 16, 16]} />
            <meshStandardMaterial
              color={chapter >= 5 ? '#fb923c' : '#38bdf8'}
              emissive={chapter >= 5 ? '#ef4444' : '#38bdf8'}
              emissiveIntensity={1.9}
              wireframe
            />
          </mesh>
        </group>
      ))}

      {/* Override Node Beta */}
      <group position={[-2.3, 0, -18]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[0.7, 2.2, 0.7]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.75} />
        </mesh>
        <mesh position={[0.36, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.58, 0.7]} />
          <meshStandardMaterial
            color={overrides.beta ? '#22c55e' : '#fb923c'}
            emissive={overrides.beta ? '#22c55e' : '#ef4444'}
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>

      {/* Override Node Gamma */}
      <group position={[2.3, 0, -27]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[0.7, 2.2, 0.7]} />
          <meshStandardMaterial color="#1e3a8a" metalness={0.75} />
        </mesh>
        <mesh position={[-0.36, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.58, 0.7]} />
          <meshStandardMaterial
            color={overrides.gamma ? '#22c55e' : '#fb923c'}
            emissive={overrides.gamma ? '#22c55e' : '#ef4444'}
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>

      {/* Anomaly Chamber (z: -34 to -55) */}
      <mesh receiveShadow position={[0, -0.05, -44.5]}>
        <boxGeometry args={[16, 0.1, 21]} />
        <meshStandardMaterial color="#2a0f18" roughness={0.22} metalness={0.75} />
      </mesh>
      <mesh position={[0, 7.6, -44.5]}>
        <boxGeometry args={[16, 0.2, 21]} />
        <meshStandardMaterial color="#1f0912" />
      </mesh>
      {[-7.9, 7.9].map((x, idx) => (
        <mesh key={idx} position={[x, 3.8, -44.5]}>
          <boxGeometry args={[0.2, 7.6, 21]} />
          <meshStandardMaterial color="#3b0d1b" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 3.8, -54.5]}>
        <boxGeometry args={[16, 7.6, 0.3]} />
        <meshStandardMaterial color="#270a1c" />
      </mesh>
      <pointLight position={[0, 5, -43]} color="#fb923c" intensity={6} distance={22} />
    </group>
  );
}
