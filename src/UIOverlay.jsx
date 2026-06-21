import { useRef, useEffect } from "react";
import { inputState } from "./inputState";

export default function UIOverlay({ activeHouse, modalHouse, onCloseModal, onTapInteract }) {
  const joystickBaseRef = useRef(null);
  const stickRef = useRef(null);
  const draggingRef = useRef(false);
  const centerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (clientX, clientY) => {
      if (!draggingRef.current || !stickRef.current) return;
      const dx = clientX - centerRef.current.x;
      const dy = clientY - centerRef.current.y;
      const maxDist = 35;
      const dist = Math.min(Math.hypot(dx, dy), maxDist);
      const angle = Math.atan2(dy, dx);
      const sx = Math.cos(angle) * dist;
      const sy = Math.sin(angle) * dist;
      stickRef.current.style.transform = `translate(${sx}px, ${sy}px)`;
      inputState.joystickX = sx / maxDist;
      inputState.joystickY = sy / maxDist;
    };

    const handleStart = (clientX, clientY) => {
      draggingRef.current = true;
      const rect = joystickBaseRef.current.getBoundingClientRect();
      centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };

    const handleEnd = () => {
      draggingRef.current = false;
      inputState.joystickX = 0;
      inputState.joystickY = 0;
      if (stickRef.current) stickRef.current.style.transform = "translate(0px, 0px)";
    };

    const onTouchStart = (e) => {
      const t = e.touches[0];
      handleStart(t.clientX, t.clientY);
    };
    const onTouchMove = (e) => {
      const t = e.touches[0];
      handleMove(t.clientX, t.clientY);
    };
    const onTouchEnd = () => handleEnd();

    const onMouseDown = (e) => handleStart(e.clientX, e.clientY);
    const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const onMouseUp = () => handleEnd();

    const base = joystickBaseRef.current;
    if (base) {
      base.addEventListener("touchstart", onTouchStart);
      base.addEventListener("mousedown", onMouseDown);
    }
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      if (base) {
        base.removeEventListener("touchstart", onTouchStart);
        base.removeEventListener("mousedown", onMouseDown);
      }
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  const handleInteractTap = () => {
    inputState.interactPressed = true;
    onTapInteract();
    setTimeout(() => {
      inputState.interactPressed = false;
    }, 150);
  };

  return (
    <>
      <div className="hud">
        <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</div>
        <div><kbd>E</kbd> Enter House</div>
      </div>

      {activeHouse && (
        <div className="interact-prompt">
          Press <kbd>E</kbd> or tap the button to enter {activeHouse.name}
        </div>
      )}

      <div className="joystick-zone">
        <div className="joystick-base" ref={joystickBaseRef}>
          <div className="joystick-stick" ref={stickRef} />
        </div>
      </div>

      <button className="interact-button" onClick={handleInteractTap}>
        E
      </button>

      {modalHouse && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <span>{modalHouse.name}</span>
              <button onClick={onCloseModal}>Close</button>
            </div>
            <iframe src={modalHouse.url} title={modalHouse.name} />
          </div>
        </div>
      )}
    </>
  );
}