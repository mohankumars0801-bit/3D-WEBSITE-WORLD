import { useRef, useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { inputState } from "./inputState";

const MOVE_SPEED = 4.2;
const TURN_SPEED = 12;

function useToonGradientMap() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    const colors = ["#2b2b2b", "#5a5a5a", "#9a9a9a", "#ffffff"];
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i, 0, 1, 1);
    });
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.NearestFilter;
    texture.magFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }, []);
}

export default function Player({ onMove, startPosition = [0, 0, -3] }) {
  const group = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const leftLeg = useRef();
  const rightLeg = useRef();
  const gradientMap = useToonGradientMap();
  const { camera } = useThree();

  const keys = useRef({ forward: false, backward: false, left: false, right: false });
  const facing = useRef(0);
  const walkCycle = useRef(0);
  const cameraInitialized = useRef(false);

  useEffect(() => {
    const down = (e) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          keys.current.forward = true;
          break;
        case "KeyS":
        case "ArrowDown":
          keys.current.backward = true;
          break;
        case "KeyA":
        case "ArrowLeft":
          keys.current.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          keys.current.right = true;
          break;
        case "KeyE":
          inputState.interactPressed = true;
          break;
        default:
          break;
      }
    };
    const up = (e) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          keys.current.forward = false;
          break;
        case "KeyS":
        case "ArrowDown":
          keys.current.backward = false;
          break;
        case "KeyA":
        case "ArrowLeft":
          keys.current.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          keys.current.right = false;
          break;
        case "KeyE":
          inputState.interactPressed = false;
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;

    let moveX = 0;
    let moveZ = 0;
    if (keys.current.forward) moveZ -= 1;
    if (keys.current.backward) moveZ += 1;
    if (keys.current.left) moveX -= 1;
    if (keys.current.right) moveX += 1;

    moveX += inputState.joystickX;
    moveZ += inputState.joystickY;

    const len = Math.hypot(moveX, moveZ);
    const isMoving = len > 0.05;

    if (isMoving) {
      moveX /= len;
      moveZ /= len;

      group.current.position.x += moveX * MOVE_SPEED * delta;
      group.current.position.z += moveZ * MOVE_SPEED * delta;

      group.current.position.x = THREE.MathUtils.clamp(group.current.position.x, -16, 16);
      group.current.position.z = THREE.MathUtils.clamp(group.current.position.z, -8, 70);

      const targetAngle = Math.atan2(moveX, moveZ);
      let angleDiff = targetAngle - facing.current;
      angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
      facing.current += angleDiff * Math.min(1, TURN_SPEED * delta);
      group.current.rotation.y = facing.current;

      walkCycle.current += delta * 9;
      const swing = Math.sin(walkCycle.current) * 0.65;
      if (leftArm.current) leftArm.current.rotation.x = swing;
      if (rightArm.current) rightArm.current.rotation.x = -swing;
      if (leftLeg.current) leftLeg.current.rotation.x = -swing;
      if (rightLeg.current) rightLeg.current.rotation.x = swing;
    } else {
      const ease = Math.min(1, 6 * delta);
      if (leftArm.current) leftArm.current.rotation.x *= 1 - ease;
      if (rightArm.current) rightArm.current.rotation.x *= 1 - ease;
      if (leftLeg.current) leftLeg.current.rotation.x *= 1 - ease;
      if (rightLeg.current) rightLeg.current.rotation.x *= 1 - ease;
    }

    const behind = new THREE.Vector3(0, 0, 1)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), facing.current)
      .multiplyScalar(6.5);
    const desiredCamPos = group.current.position.clone().add(behind).add(new THREE.Vector3(0, 4.2, 0));

    if (!cameraInitialized.current) {
      camera.position.copy(desiredCamPos);
      cameraInitialized.current = true;
    } else {
      camera.position.lerp(desiredCamPos, 1 - Math.pow(0.0001, delta));
    }

    const lookTarget = group.current.position.clone().add(new THREE.Vector3(0, 1.3, 0));
    camera.lookAt(lookTarget);

    inputState.playerPos.x = group.current.position.x;
    inputState.playerPos.z = group.current.position.z;

    if (onMove) onMove(group.current.position);
  });

  return (
    <group ref={group} position={startPosition}>
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.3]} />
        <meshToonMaterial color="#1a1a2e" gradientMap={gradientMap} />
      </mesh>

      <mesh position={[0, 1.0, 0.16]} castShadow>
        <boxGeometry args={[0.52, 0.72, 0.02]} />
        <meshToonMaterial color="#2d6a4f" gradientMap={gradientMap} />
      </mesh>

      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshToonMaterial color="#ffd9b3" gradientMap={gradientMap} />
      </mesh>

      <mesh position={[0, 1.72, -0.02]} castShadow>
        <boxGeometry args={[0.38, 0.16, 0.38]} />
        <meshToonMaterial color="#1c1c1c" gradientMap={gradientMap} />
      </mesh>

      <group ref={leftArm} position={[-0.32, 1.25, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[0.16, 0.6, 0.16]} />
          <meshToonMaterial color="#1a1a2e" gradientMap={gradientMap} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.32, 1.25, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[0.16, 0.6, 0.16]} />
          <meshToonMaterial color="#1a1a2e" gradientMap={gradientMap} />
        </mesh>
      </group>

      <group ref={leftLeg} position={[-0.14, 0.65, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[0.18, 0.65, 0.18]} />
          <meshToonMaterial color="#0d0d14" gradientMap={gradientMap} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.14, 0.65, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[0.18, 0.65, 0.18]} />
          <meshToonMaterial color="#0d0d14" gradientMap={gradientMap} />
        </mesh>
      </group>

      <mesh position={[0, 1.1, -0.22]} rotation={[0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.9, 0.04]} />
        <meshStandardMaterial
          color="#cfd8dc"
          emissive="#5ad7ff"
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
}