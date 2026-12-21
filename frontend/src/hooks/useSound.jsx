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

const useSound = (src, volume = 0.15) => {
  useEffect(() => { new Audio(src).preload = "auto"; }, [src]); // warm the cache

  const play = useCallback(() => {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.play().catch(() => {});
  }, [src, volume]);

  return { play };
};

export default useSound;
