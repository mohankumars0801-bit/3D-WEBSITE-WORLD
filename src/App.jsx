import { useState, useCallback, useEffect } from "react";
import Scene from "./Scene";
import UIOverlay from "./UIOverlay";
import MiniMap from "./MiniMap";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeHouse, setActiveHouse] = useState(null);
  const [modalHouse, setModalHouse] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const handleActiveHouseChange = useCallback((house) => {
    setActiveHouse(house);
  }, []);

  const handleInteract = useCallback((house) => {
    if (house.type === "modal") {
      setModalHouse(house);
    } else {
      window.open(house.url, "_blank");
    }
  }, []);

  const handleTapInteract = useCallback(() => {
    if (activeHouse) handleInteract(activeHouse);
  }, [activeHouse, handleInteract]);

  const handleCloseModal = useCallback(() => {
    setModalHouse(null);
  }, []);

  return (
    <>
      {loading && (
        <div className="loading-screen">
          <h1>Entering the Village...</h1>
          <div className="spinner" />
        </div>
      )}
      <Scene onActiveHouseChange={handleActiveHouseChange} onInteract={handleInteract} />
      <UIOverlay
        activeHouse={activeHouse}
        modalHouse={modalHouse}
        onCloseModal={handleCloseModal}
        onTapInteract={handleTapInteract}
      />
      <MiniMap />
    </>
  );
}