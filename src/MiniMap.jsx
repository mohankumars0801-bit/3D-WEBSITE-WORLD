import { useState, useEffect, useRef } from "react";
import { houses } from "./houses";
import { inputState } from "./inputState";

const MAP_WIDTH = 140;
const MAP_HEIGHT = 220;
const WORLD_X_RANGE = 20;
const WORLD_Z_MIN = -10;
const WORLD_Z_MAX = Math.max(...houses.map((h) => h.position[2])) + 15;

function worldToMap(x, z) {
  const px = ((x + WORLD_X_RANGE) / (WORLD_X_RANGE * 2)) * MAP_WIDTH;
  const pz = ((z - WORLD_Z_MIN) / (WORLD_Z_MAX - WORLD_Z_MIN)) * MAP_HEIGHT;
  return { px, pz };
}

export default function MiniMap() {
  const [playerPoint, setPlayerPoint] = useState(worldToMap(0, -3));
  const frameRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      const p = inputState.playerPos;
      setPlayerPoint(worldToMap(p.x, p.z));
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <div className="minimap">
      {houses.map((house) => {
        const { px, pz } = worldToMap(house.position[0], house.position[2]);
        return (
          <div
            key={house.id}
            title={house.name}
            style={{
              position: "absolute",
              left: px - 4,
              top: pz - 4,
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: house.color,
              border: "1px solid rgba(255,255,255,0.6)",
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          left: playerPoint.px - 5,
          top: playerPoint.pz - 5,
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: "#ffffff",
          border: "2px solid #6c5ce7",
          boxShadow: "0 0 6px rgba(108,92,231,0.9)",
        }}
      />
    </div>
  );
}