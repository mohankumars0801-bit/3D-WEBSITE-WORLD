// World.jsx
// ANIME-STYLE WORLD (Demon Slayer inspired): toon-shaded ground/trees,
// dramatic dusk sky, drifting fog, glowing lanterns, falling cherry blossoms.

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sky, Cloud } from "@react-three/drei";
import * as THREE from "three";

/* ---------------------------------------------------------
   Toon gradient map - creates the classic 3-tone cel-shaded
   look (dark / mid / light bands) instead of smooth realistic
   shading. This is the #1 ingredient for an "anime" look.
--------------------------------------------------------- */
function useToonGradientMap() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    // 4 bands: shadow, mid-shadow, mid-light, highlight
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

/* ---------------------------------------------------------
   Anime tree: bold, saturated, toon-shaded foliage with thick
   dark trunk - reads like a background tree from a shounen anime.
--------------------------------------------------------- */
function AnimeTree({ position, gradientMap, hue = "#ff8fa3" }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.22, 1.3, 6]} />
        <meshToonMaterial color="#2b1d14" gradientMap={gradientMap} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshToonMaterial color={hue} gradientMap={gradientMap} />
      </mesh>
      <mesh position={[0.5, 2.0, 0.3]} castShadow>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshToonMaterial color={hue} gradientMap={gradientMap} />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------
   Glowing paper-lantern streetlight - the warm orange glow
   against a dusky sky is a core "anime night scene" cue.
--------------------------------------------------------- */
function Lantern({ position, gradientMap }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3, 8]} />
        <meshToonMaterial color="#1c1c1c" gradientMap={gradientMap} />
      </mesh>
      <mesh position={[0, 3.1, 0]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial
          color="#ffb84d"
          emissive="#ff8c1a"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0, 3.1, 0]}
        intensity={10}
        distance={9}
        color="#ff9d3c"
      />
    </group>
  );
}

/* ---------------------------------------------------------
   Falling cherry blossom petals - classic anime atmosphere
   particle effect, drifting down + sideways with rotation.
--------------------------------------------------------- */
function CherryBlossoms({ count = 150, area = 70 }) {
  const meshRef = useRef();

  const data = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (Math.random() - 0.5) * area,
        y: Math.random() * 18 + 2,
        z: Math.random() * area,
        speed: 0.4 + Math.random() * 0.6,
        drift: Math.random() * 0.4 - 0.2,
        rotSpeed: Math.random() * 2,
      });
    }
    return arr;
  }, [count, area]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    data.forEach((p, i) => {
      p.y -= p.speed * delta;
      p.x += Math.sin(p.y * 2) * p.drift * delta;
      if (p.y < 0) p.y = 18;
      const m = new THREE.Object3D();
      m.position.set(p.x, p.y, p.z);
      m.rotation.set(p.y * p.rotSpeed, p.y * p.rotSpeed, 0);
      m.scale.setScalar(0.12);
      m.updateMatrix();
      meshRef.current.setMatrixAt(i, m.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        color="#ffc2d1"
        side={THREE.DoubleSide}
        transparent
        opacity={0.9}
      />
    </instancedMesh>
  );
}

export default function World({ roadLength = 60 }) {
  const gradientMap = useToonGradientMap();

  const trees = useMemo(() => {
    const arr = [];
    const hues = ["#ff8fa3", "#ffb3c6", "#ff6f91", "#ffa3b1"];
    for (let z = -5; z < roadLength; z += 7) {
      arr.push({ pos: [-12 - Math.random() * 2, 0, z], hue: hues[Math.floor(Math.random() * hues.length)] });
      arr.push({ pos: [12 + Math.random() * 2, 0, z], hue: hues[Math.floor(Math.random() * hues.length)] });
    }
    return arr;
  }, [roadLength]);

  const lanterns = useMemo(() => {
    const arr = [];
    for (let z = -2; z < roadLength; z += 12) {
      arr.push([-4.5, 0, z]);
      arr.push([4.5, 0, z]);
    }
    return arr;
  }, [roadLength]);

  const fences = useMemo(() => {
    const arr = [];
    for (let z = -5; z < roadLength; z += 1.3) {
      arr.push([-4.8, 0, z]);
      arr.push([4.8, 0, z]);
    }
    return arr;
  }, [roadLength]);

  return (
    <group>
      {/* ---------- ANIME DUSK SKY ---------- */}
      <Sky
        distance={450000}
        sunPosition={[5, 1.2, -8]}
        turbidity={8}
        rayleigh={3}
        mieCoefficient={0.02}
        mieDirectionalG={0.9}
      />
      <fog attach="fog" args={["#2b1f3a", 12, 75]} />

      {/* ---------- LIGHTING (warm rim + cool fill, anime style) ---------- */}
      <ambientLight intensity={0.6} color="#7d6aa8" />
      <directionalLight
        position={[15, 25, -10]}
        intensity={1.6}
        color="#ffb88c"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={100}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />
      <hemisphereLight skyColor="#7c5cff" groundColor="#ff8a65" intensity={0.4} />

      {/* ---------- GROUND (toon shaded grass) ---------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, roadLength / 2]} receiveShadow>
        <planeGeometry args={[60, roadLength + 30]} />
        <meshToonMaterial color="#4d3b6b" gradientMap={gradientMap} />
      </mesh>

      {/* ---------- ROAD ---------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, roadLength / 2]} receiveShadow>
        <planeGeometry args={[8, roadLength + 20]} />
        <meshToonMaterial color="#3a2f4d" gradientMap={gradientMap} />
      </mesh>

      {/* Road center dashes */}
      {Array.from({ length: Math.floor(roadLength / 4) }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -5 + i * 4]}>
          <planeGeometry args={[0.2, 1.5]} />
          <meshToonMaterial color="#ffd866" gradientMap={gradientMap} />
        </mesh>
      ))}

      {/* ---------- TREES ---------- */}
      {trees.map((t, i) => (
        <AnimeTree key={`tree-${i}`} position={t.pos} hue={t.hue} gradientMap={gradientMap} />
      ))}

      {/* ---------- LANTERNS ---------- */}
      {lanterns.map((pos, i) => (
        <Lantern key={`lantern-${i}`} position={pos} gradientMap={gradientMap} />
      ))}

      {/* ---------- FENCES ---------- */}
      {fences.map((pos, i) => (
        <group key={`fence-${i}`} position={pos}>
          <mesh position={[-0.6, 0.4, 0]}>
            <boxGeometry args={[0.08, 0.8, 0.08]} />
            <meshToonMaterial color="#1c1c1c" gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0.6, 0.4, 0]}>
            <boxGeometry args={[0.08, 0.8, 0.08]} />
            <meshToonMaterial color="#1c1c1c" gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.3, 0.08, 0.05]} />
            <meshToonMaterial color="#2e2e2e" gradientMap={gradientMap} />
          </mesh>
        </group>
      ))}

      {/* ---------- ATMOSPHERIC CLOUDS ---------- */}
      <Cloud position={[-12, 16, 10]} speed={0.1} opacity={0.35} color="#ffb3c6" />
      <Cloud position={[14, 18, 28]} speed={0.08} opacity={0.3} color="#caa6ff" />
      <Cloud position={[-8, 17, 50]} speed={0.12} opacity={0.3} color="#ffd9a0" />

      {/* ---------- CHERRY BLOSSOM PETALS ---------- */}
      <CherryBlossoms count={160} area={70} />
    </group>
  );
}
