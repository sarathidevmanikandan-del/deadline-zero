import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import AlexCharacter from './AlexCharacter';
import { soundEngine } from '../audio/SoundEngine';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _wp = new THREE.Vector3();

export default function PlayerController({
  playerPosRef,
  playerYawRef,
  teleportTarget,
  onTeleportHandled,
  cutsceneMode,
  cutsceneCamera,
  scriptedWaypoint,
  scriptedLookAt,
  scriptedAnim,
  isSitting,
  isTalking,
  isPaused,
  dissolve,
  onPortalEnter,
}) {
  const rbRef = useRef();
  const modelGroupRef = useRef();
  const { camera, gl } = useThree();

  const keys = useRef({});
  const yaw = useRef(0);
  const pitch = useRef(0.22);
  const isDragging = useRef(false);
  const stepTimer = useRef(0);
  const [animState, setAnimState] = useState('idle');

  useEffect(() => {
    const onKeyDown = (e) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e) => {
      keys.current[e.code] = false;
    };
    const onMouseDown = (e) => {
      if (e.button === 0 || e.button === 2) {
        isDragging.current = true;
        soundEngine.init();
      }
    };
    const onMouseUp = () => {
      isDragging.current = false;
    };
    const onMouseMove = (e) => {
      if (isPaused || cutsceneMode) return;
      if (document.pointerLockElement === gl.domElement || isDragging.current) {
        yaw.current -= e.movementX * 0.0032;
        pitch.current = THREE.MathUtils.clamp(pitch.current + e.movementY * 0.0025, -0.25, 0.95);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    gl.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      gl.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [gl, isPaused, cutsceneMode]);

  useEffect(() => {
    if (teleportTarget && rbRef.current) {
      rbRef.current.setTranslation(
        { x: teleportTarget[0], y: teleportTarget[1], z: teleportTarget[2] },
        true
      );
      rbRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      onTeleportHandled?.();
    }
  }, [teleportTarget, onTeleportHandled]);

  useFrame((_, delta) => {
    if (!rbRef.current) return;

    const pos = rbRef.current.translation();
    playerPosRef.current.set(pos.x, pos.y, pos.z);
    if (playerYawRef) playerYawRef.current = yaw.current;

    // Check Portal physical entry at z < -49.2
    if (Math.abs(pos.x) < 4 && pos.z < -49.2) {
      onPortalEnter?.();
    }

    // Story-directed cutscene mode with smooth waypoint navigation
    if (cutsceneMode) {
      const vel = rbRef.current.linvel();
      let arrived = true;

      if (scriptedWaypoint) {
        _wp.set(scriptedWaypoint[0] - pos.x, 0, scriptedWaypoint[2] - pos.z);
        const dist = _wp.length();
        if (dist > 0.25) {
          arrived = false;
          _wp.normalize();
          const walkSpeed = 3.2;
          rbRef.current.setLinvel({ x: _wp.x * walkSpeed, y: vel.y, z: _wp.z * walkSpeed }, true);
          if (modelGroupRef.current) {
            const targetRot = Math.atan2(_wp.x, _wp.z);
            let diff = targetRot - modelGroupRef.current.rotation.y;
            while (diff < -Math.PI) diff += Math.PI * 2;
            while (diff > Math.PI) diff -= Math.PI * 2;
            modelGroupRef.current.rotation.y += diff * Math.min(1, delta * 10);
          }
          if (animState !== 'walk') setAnimState('walk');
          stepTimer.current += delta * 1.6;
          if (stepTimer.current > 0.7) {
            stepTimer.current = 0;
            soundEngine.playFootstep();
          }
        }
      }

      if (arrived) {
        rbRef.current.setLinvel({ x: 0, y: vel.y, z: 0 }, true);
        if (scriptedLookAt && modelGroupRef.current) {
          const dx = scriptedLookAt[0] - pos.x;
          const dz = scriptedLookAt[2] - pos.z;
          const targetRot = Math.atan2(dx, dz);
          let diff = targetRot - modelGroupRef.current.rotation.y;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          modelGroupRef.current.rotation.y += diff * Math.min(1, delta * 8);
        }
        const desiredAnim = scriptedAnim || (isTalking ? 'talk' : isSitting ? 'sit' : 'idle');
        if (animState !== desiredAnim) setAnimState(desiredAnim);
      }

      if (cutsceneCamera) {
        _camPos.set(...cutsceneCamera.position);
        _camTarget.set(...cutsceneCamera.lookAt);
        camera.position.lerp(_camPos, Math.min(1, delta * 2.8));
        camera.lookAt(_camTarget);
      }
      return;
    }

    if (isPaused) return;

    // Interactive Third-Person Player Control
    const k = keys.current;
    const moveForward = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    const moveRight = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    const sprinting = Boolean(k.ShiftLeft || k.ShiftRight);
    const jumping = Boolean(k.Space);

    if (k.KeyQ) yaw.current += delta * 1.8;

    if (isSitting) {
      rbRef.current.setLinvel({ x: 0, y: rbRef.current.linvel().y, z: 0 }, true);
      if (animState !== 'sit') setAnimState('sit');
    } else {
      _forward.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
      _right.set(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
      _moveDir.set(0, 0, 0);
      _moveDir.addScaledVector(_forward, moveForward);
      _moveDir.addScaledVector(_right, moveRight);

      const vel = rbRef.current.linvel();
      const grounded = Math.abs(vel.y) < 0.15;

      if (_moveDir.lengthSq() > 0.001) {
        _moveDir.normalize();
        const speed = sprinting ? 7.2 : 4.1;
        rbRef.current.setLinvel(
          { x: _moveDir.x * speed, y: vel.y, z: _moveDir.z * speed },
          true
        );

        if (modelGroupRef.current) {
          const targetRot = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = targetRot - modelGroupRef.current.rotation.y;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          modelGroupRef.current.rotation.y += diff * Math.min(1, delta * 12);
        }

        if (!grounded) {
          if (animState !== 'jump') setAnimState('jump');
        } else {
          const nextAnim = sprinting ? 'run' : 'walk';
          if (animState !== nextAnim) setAnimState(nextAnim);
          stepTimer.current += delta * (sprinting ? 2.8 : 1.7);
          if (stepTimer.current > 0.7) {
            stepTimer.current = 0;
            soundEngine.playFootstep();
          }
        }
      } else {
        rbRef.current.setLinvel({ x: 0, y: vel.y, z: 0 }, true);
        if (!grounded) {
          if (animState !== 'jump') setAnimState('jump');
        } else if (isTalking) {
          if (animState !== 'talk') setAnimState('talk');
        } else if (animState !== 'idle') {
          setAnimState('idle');
        }
      }

      if (jumping && grounded) {
        rbRef.current.setLinvel({ x: vel.x, y: 5.5, z: vel.z }, true);
      }
    }

    const camDist = isSitting ? 3.2 : 4.4;
    const camHeight = isSitting ? 1.55 : 1.85;
    const offsetX = Math.sin(yaw.current) * Math.cos(pitch.current) * camDist;
    const offsetY = Math.sin(pitch.current) * camDist + camHeight;
    const offsetZ = Math.cos(yaw.current) * Math.cos(pitch.current) * camDist;

    _camPos.set(pos.x + offsetX, Math.max(0.6, pos.y + offsetY), pos.z + offsetZ);
    _camTarget.set(pos.x, pos.y + 1.15, pos.z);

    camera.position.lerp(_camPos, Math.min(1, delta * 9));
    camera.lookAt(_camTarget);
  });

  return (
    <RigidBody
      ref={rbRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={[0, 1.2, 14.5]}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
    >
      <CapsuleCollider args={[0.55, 0.32]} position={[0, 0.9, 0]} />
      <group ref={modelGroupRef}>
        <AlexCharacter animState={animState} dissolve={dissolve} />
      </group>
    </RigidBody>
  );
}
