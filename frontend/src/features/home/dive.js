/** How far the visitor has flown past the opening screen: 0 at the top, 1 on arrival. */
export const dive = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : Math.min(1, window.scrollY / (window.innerHeight * 1.2));
