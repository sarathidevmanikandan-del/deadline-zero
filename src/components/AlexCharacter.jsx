import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * 3D Human Character: Alex (Reference Video Match)
 * Short dark-brown swept hair, warm skin tone, dark charcoal-navy collared tech-jacket
 * over deep-indigo shirt, dark tailored trousers, smooth animation blending.
 */
export default function AlexCharacter({
  animState = 'idle',
  dissolve = false,
}) {
  const rootRef = useRef();
  const torsoRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const coatTailRef = useRef();
  const particlesRef = useRef();

  const dissolveParticles = useMemo(() => {
    const count = 200;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.9;
      positions[i * 3 + 1] = Math.random() * 1.85;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const blend = Math.min(1, delta * 10);
    const speed = animState === 'run' ? 11 : animState === 'walk' ? 6.5 : 1.8;
    const swing = animState === 'run' ? 0.72 : animState === 'walk' ? 0.44 : 0;

    if (torsoRef.current && leftArmRef.current && rightArmRef.current && leftLegRef.current && rightLegRef.current) {
      if (animState === 'sit' || animState === 'typing') {
        const isTyping = animState === 'typing';
        torsoRef.current.position.y = THREE.MathUtils.lerp(torsoRef.current.position.y, 0.62, blend);
        torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, isTyping ? 0.14 : 0.06, blend);
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -1.45, blend);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -1.45, blend);
        const typeL = isTyping ? -0.95 + Math.sin(t * 18) * 0.08 : -0.65;
        const typeR = isTyping ? -0.95 + Math.cos(t * 18) * 0.08 : -0.65;
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, typeL, blend);
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, typeR, blend);
      } else if (animState === 'reactDanger') {
        torsoRef.current.position.y = THREE.MathUtils.lerp(torsoRef.current.position.y, 0.94, blend);
        torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, -0.14, blend);
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0.18, blend);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -0.22, blend);
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -1.1 + Math.sin(t * 6) * 0.06, blend);
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.95 + Math.cos(t * 6) * 0.06, blend);
      } else if (animState === 'jump') {
        torsoRef.current.position.y = THREE.MathUtils.lerp(torsoRef.current.position.y, 1.05, blend);
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0.35, blend);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -0.45, blend);
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.8, blend);
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.6, blend);
      } else {
        const bob = animState === 'idle' || animState === 'talk'
          ? Math.sin(t * 2) * 0.012
          : Math.abs(Math.sin(t * speed)) * 0.05;
        torsoRef.current.position.y = THREE.MathUtils.lerp(torsoRef.current.position.y, 0.96 + bob, blend);
        torsoRef.current.rotation.x = THREE.MathUtils.lerp(
          torsoRef.current.rotation.x,
          animState === 'run' ? 0.14 : animState === 'walk' ? 0.05 : 0,
          blend
        );

        const legAngle = Math.sin(t * speed) * swing;
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, legAngle, blend);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -legAngle, blend);

        const armIdle = animState === 'talk' ? Math.sin(t * 4.5) * 0.22 - 0.3 : Math.sin(t * 1.5) * 0.03;
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          swing ? -legAngle * 0.85 : armIdle,
          blend
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          swing ? legAngle * 0.85 : -armIdle * 0.65,
          blend
        );
      }
    }

    if (headRef.current) {
      const targetYaw =
        animState === 'reactDanger'
          ? Math.sin(t * 3.5) * 0.22
          : animState === 'talk'
          ? Math.sin(t * 2.4) * 0.12
          : Math.sin(t * 0.8) * 0.04;
      const targetPitch =
        animState === 'typing'
          ? 0.14
          : animState === 'reactDanger'
          ? -0.15
          : animState === 'talk'
          ? Math.sin(t * 3.1) * 0.06
          : 0;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, blend);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetPitch, blend);
    }

    if (coatTailRef.current) {
      const targetCoat =
        animState === 'run'
          ? 0.28 + Math.sin(t * 11) * 0.06
          : animState === 'walk'
          ? 0.12 + Math.sin(t * 6.5) * 0.03
          : 0.04;
      coatTailRef.current.rotation.x = THREE.MathUtils.lerp(coatTailRef.current.rotation.x, targetCoat, blend);
    }

    if (particlesRef.current && dissolve) {
      const posAttr = particlesRef.current.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) + delta * (0.4 + (i % 5) * 0.12);
        if (y > 2.3) y = 0.1;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  });

  const skinColor = '#e6b89c';
  const hairColor = '#211815';
  const jacketColor = '#263347';
  const shirtColor = '#1e3a5f';
  const trouserColor = '#1d2433';

  return (
    <group ref={rootRef}>
      <group ref={torsoRef} position={[0, 0.96, 0]}>
        {/* Deep-indigo crew-neck inner shirt */}
        <mesh castShadow receiveShadow position={[0, 0.16, 0.01]}>
          <cylinderGeometry args={[0.17, 0.15, 0.5, 16]} />
          <meshStandardMaterial color={shirtColor} roughness={0.65} />
        </mesh>

        {/* Charcoal-navy tailored tech-jacket */}
        <mesh castShadow receiveShadow position={[0, 0.14, -0.01]}>
          <boxGeometry args={[0.4, 0.56, 0.22]} />
          <meshStandardMaterial color={jacketColor} roughness={0.48} metalness={0.22} />
        </mesh>

        {/* Structured jacket lapels & collar */}
        <mesh castShadow position={[-0.1, 0.37, 0.105]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.09, 0.18, 0.025]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh castShadow position={[0.1, 0.37, 0.105]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.09, 0.18, 0.025]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh castShadow position={[0, 0.44, -0.03]}>
          <cylinderGeometry args={[0.13, 0.14, 0.09, 14]} />
          <meshStandardMaterial color={jacketColor} roughness={0.45} />
        </mesh>

        {/* Subtle cyan tech seam */}
        <mesh position={[0, 0.16, 0.112]}>
          <boxGeometry args={[0.014, 0.32, 0.005]} />
          <meshStandardMaterial color="#38bdf8" emissive="#00e5ff" emissiveIntensity={0.8} />
        </mesh>

        {/* Coat tail */}
        <group ref={coatTailRef} position={[0, -0.14, -0.04]}>
          <mesh castShadow position={[0, -0.18, 0]}>
            <boxGeometry args={[0.41, 0.36, 0.18]} />
            <meshStandardMaterial color="#1f293b" roughness={0.5} metalness={0.22} />
          </mesh>
        </group>

        {/* Sculpted Head & Neck matching Alex in final.mp4 */}
        <group ref={headRef} position={[0, 0.56, 0]}>
          <mesh castShadow position={[0, -0.08, 0]}>
            <cylinderGeometry args={[0.058, 0.068, 0.13, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
          {/* Organic rounded head */}
          <mesh castShadow position={[0, 0.075, 0]} scale={[0.92, 1.12, 0.98]}>
            <sphereGeometry args={[0.118, 20, 20]} />
            <meshStandardMaterial color={skinColor} roughness={0.5} />
          </mesh>
          {/* Nose bridge */}
          <mesh position={[0, 0.06, 0.112]}>
            <boxGeometry args={[0.022, 0.045, 0.025]} />
            <meshStandardMaterial color="#dba88a" roughness={0.5} />
          </mesh>
          {/* Swept short dark-brown hair (top volume + sides + back) */}
          <mesh castShadow position={[0, 0.165, -0.005]} scale={[1.02, 0.68, 1.06]}>
            <sphereGeometry args={[0.118, 18, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0.02, 0.185, 0.035]} rotation={[0.15, 0.25, -0.18]}>
            <boxGeometry args={[0.16, 0.055, 0.13]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, 0.09, -0.085]}>
            <boxGeometry args={[0.19, 0.13, 0.065]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          {/* Eyebrows */}
          <mesh position={[-0.044, 0.112, 0.106]} rotation={[0, 0, 0.05]}>
            <boxGeometry args={[0.036, 0.01, 0.012]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>
          <mesh position={[0.044, 0.112, 0.106]} rotation={[0, 0, -0.05]}>
            <boxGeometry args={[0.036, 0.01, 0.012]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.044, 0.088, 0.108]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[-0.044, 0.088, 0.118]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshStandardMaterial color="#1e1b18" />
          </mesh>
          <mesh position={[0.044, 0.088, 0.108]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.044, 0.088, 0.118]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshStandardMaterial color="#1e1b18" />
          </mesh>
        </group>

        {/* Left Arm (Rounded Capsule Sleeve + Hand) */}
        <group ref={leftArmRef} position={[-0.255, 0.36, 0]}>
          <mesh castShadow position={[0, -0.23, 0]}>
            <capsuleGeometry args={[0.056, 0.4, 8, 12]} />
            <meshStandardMaterial color={jacketColor} roughness={0.48} metalness={0.2} />
          </mesh>
          <mesh castShadow position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.255, 0.36, 0]}>
          <mesh castShadow position={[0, -0.23, 0]}>
            <capsuleGeometry args={[0.056, 0.4, 8, 12]} />
            <meshStandardMaterial color={jacketColor} roughness={0.48} metalness={0.2} />
          </mesh>
          <mesh castShadow position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.1, -0.14, 0]}>
          <mesh castShadow position={[0, -0.35, 0]}>
            <capsuleGeometry args={[0.072, 0.56, 8, 12]} />
            <meshStandardMaterial color={trouserColor} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0, -0.73, 0.03]}>
            <boxGeometry args={[0.13, 0.1, 0.22]} />
            <meshStandardMaterial color="#141820" roughness={0.38} metalness={0.35} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.1, -0.14, 0]}>
          <mesh castShadow position={[0, -0.35, 0]}>
            <capsuleGeometry args={[0.072, 0.56, 8, 12]} />
            <meshStandardMaterial color={trouserColor} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0, -0.73, 0.03]}>
            <boxGeometry args={[0.13, 0.1, 0.22]} />
            <meshStandardMaterial color="#141820" roughness={0.38} metalness={0.35} />
          </mesh>
        </group>
      </group>

      {dissolve && (
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={dissolveParticles.length / 3}
              array={dissolveParticles}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#38bdf8"
            size={0.055}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
}
