import { useEffect, useState } from "react";

/** A ring that expands wherever the visitor clicks. */
export function ClickRipple() {
  const [rings, setRings] = useState([]);
  useEffect(() => {
    const add = (e) => setRings((r) => [...r.slice(-5), { id: e.timeStamp, x: e.clientX, y: e.clientY }]);
    window.addEventListener("pointerdown", add);
    return () => window.removeEventListener("pointerdown", add);
  }, []);
  return rings.map((r) => <i key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />);
}

/** Calls onIdle after `ms` without any input. */
export function useIdle(enabled, onIdle, ms = 60000) {
  useEffect(() => {
    if (!enabled) return;
    let id = setTimeout(onIdle, ms);
    const reset = () => { clearTimeout(id); id = setTimeout(onIdle, ms); };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"];
    events.forEach((name) => window.addEventListener(name, reset));
    return () => { clearTimeout(id); events.forEach((name) => window.removeEventListener(name, reset)); };
  }, [enabled, onIdle, ms]);
}
