import { Suspense, useRef, useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import World from "./World";
import Player from "./Player";
import House from "./House";
import { houses } from "./houses";
import { inputState } from "./inputState";

function InteractionWatcher({ nearHousesRef, onInteract }) {
  const prevPressed = useRef(false);

  useFrame(() => {
    const pressed = inputState.interactPressed;
    if (pressed && !prevPressed.current) {
      const nearIds = Array.from(nearHousesRef.current);
      if (nearIds.length > 0) {
        const house = houses.find((h) => h.id === nearIds[0]);
        if (house) onInteract(house);
      }
    }
    prevPressed.current = pressed;
  });

  return null;
}

export default function Scene({ onActiveHouseChange, onInteract }) {
  const nearHousesRef = useRef(new Set());
  const [playerPosObj, setPlayerPosObj] = useState(null);

  const handlePlayerMove = useCallback(
    (pos) => {
      if (!playerPosObj) setPlayerPosObj(pos);
    },
    [playerPosObj]
  );

  const setActiveHouse = useCallback(
    (house) => {
      nearHousesRef.current.add(house.id);
      onActiveHouseChange(house);
    },
    [onActiveHouseChange]
  );

  const clearActiveHouse = useCallback(
    (id) => {
      nearHousesRef.current.delete(id);
      if (nearHousesRef.current.size === 0) {
        onActiveHouseChange(null);
      }
    },
    [onActiveHouseChange]
  );

  const roadLength = Math.max(...houses.map((h) => h.position[2])) + 15;

  return (
    <Canvas shadows camera={{ fov: 55, near: 0.1, far: 200 }}>
      <Suspense fallback={null}>
        <World roadLength={roadLength} />
        <Player onMove={handlePlayerMove} />
        {houses.map((house) => (
          <House
            key={house.id}
            house={house}
            playerPosition={playerPosObj}
            onEnter={{ setActiveHouse, clearActiveHouse }}
          />
        ))}
        <InteractionWatcher nearHousesRef={nearHousesRef} onInteract={onInteract} />
        <EffectComposer>
          <Bloom intensity={0.6} luminanceThreshold={0.3} luminanceSmoothing={0.4} />
          <Vignette eskil={false} offset={0.25} darkness={0.6} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}