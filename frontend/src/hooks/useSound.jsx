import { useCallback, useEffect } from "react";

/**
 * useSound — play an audio file; handles the browser autoplay unlock.
 *   const { play } = useSound("/click.mp3", 0.3);
 *   <button onClick={play} />
 */

let unlocked = false;
const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

// Browsers block audio until the first interaction; unlock on the earliest one.
const unlock = () => {
  if (unlocked) return;
  const a = new Audio(SILENT_WAV);
  a.volume = 0;
  a.play().then(() => (unlocked = true)).catch(() => {});
};
["pointerover", "pointerdown", "keydown", "touchstart"].forEach((evt) =>
  document.addEventListener(evt, unlock, { once: true, passive: true })
);

const MIN_GAP_MS = 120; // stops sounds piling up when the mouse sweeps across cards

// One player per file, shared by every component that uses it
const players = new Map();
const getPlayer = (src) => {
  if (!players.has(src)) {
    const audio = new Audio(src);
    audio.preload = "auto";
    players.set(src, { audio, last: 0 });
  }
  return players.get(src);
};

// Visitor's sound preference, remembered in the browser
export const isMuted = () => localStorage.getItem("muted") === "1";
export const setMuted = (value) => localStorage.setItem("muted", value ? "1" : "0");

const useSound = (src, volume = 0.15) => {
  useEffect(() => { getPlayer(src); }, [src]); // warm the cache

  const play = useCallback(() => {
    if (isMuted()) return;
    const player = getPlayer(src);
    const now = performance.now();
    if (now - player.last < MIN_GAP_MS) return;
    player.last = now;
    player.audio.volume = volume;
    player.audio.currentTime = 0; // restart instead of stacking another copy
    player.audio.play().catch(() => {});
  }, [src, volume]);

  return { play };
};

export default useSound;
