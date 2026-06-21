import { useRef, useState, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function useToonGradientMap() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    const colors = ["#3a3a3a", "#7a7a7a", "#bdbdbd", "#ffffff"];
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

function useSignTexture(name, color) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#15151f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.fillStyle = color;
    ctx.font = "bold 38px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, canvas.width / 2, canvas.height / 2);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [name, color]);
}

export default function House({ house, playerPosition, onEnter }) {
  const gradientMap = useToonGradientMap();
  const signTexture = useSignTexture(house.name, house.color);
  const [isNear, setIsNear] = useState(false);
  const groupRef = useRef();
  const triggerRadius = 3.2;

  useFrame(() => {
    if (!playerPosition) return;
    const dx = playerPosition.x - house.position[0];
    const dz = playerPosition.z - house.position[2];
    const dist = Math.sqrt(dx * dx + dz * dz);
    const near = dist < triggerRadius;
    if (near !== isNear) setIsNear(near);
  });

  useEffect(() => {
    if (isNear) {
      onEnter.setActiveHouse(house);
    } else {
      onEnter.clearActiveHouse(house.id);
    }
  }, [isNear]);

  return (
    <group ref={groupRef} position={house.position}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 2.0, 2.6]} />
        <meshToonMaterial color={house.color} gradientMap={gradientMap} />
      </mesh>

      <mesh position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.1, 1.3, 4]} />
        <meshToonMaterial color="#3d2b1f" gradientMap={gradientMap} />
      </mesh>

      <mesh position={[0, 0.7, 1.31]} castShadow>
        <boxGeometry args={[0.7, 1.4, 0.05]} />
        <meshToonMaterial color="#2a2a2a" gradientMap={gradientMap} />
      </mesh>

      <mesh position={[-0.85, 1.2, 1.32]}>
        <boxGeometry args={[0.45, 0.45, 0.03]} />
        <meshStandardMaterial
          color="#fff2b8"
          emissive="#ffd866"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.85, 1.2, 1.32]}>
        <boxGeometry args={[0.45, 0.45, 0.03]} />
        <meshStandardMaterial
          color="#fff2b8"
          emissive="#ffd866"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 2.9, 1.3]}>
        <planeGeometry args={[1.8, 0.68]} />
        <meshBasicMaterial map={signTexture} transparent />
      </mesh>

      {isNear && (
        <mesh position={[0, 3.6, 1.3]}>
          <ringGeometry args={[0.18, 0.26, 24]} />
          <meshBasicMaterial color={house.color} transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
}