import { useEffect, useState } from "react";

/** Full-screen guide lines and coordinates that follow the mouse. */
export default function Crosshair() {
  const [{ x, y }, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const move = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="crosshair font-mono" aria-hidden="true">
      <i style={{ top: y, left: 0, right: 0, height: 1 }} />
      <i style={{ left: x, top: 0, bottom: 0, width: 1 }} />
      <span style={{ transform: `translate(${x + 12}px, ${y + 12}px)` }}>X:{x} Y:{y}</span>
    </div>
  );
}
