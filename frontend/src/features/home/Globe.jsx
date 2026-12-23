import { useEffect, useRef } from "react";
import { dive } from "./dive";

// evenly spread dots over the sphere
const DOTS = Array.from({ length: 2200 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 2200, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
const vec = (lat, lon) => {
  const a = (lat * Math.PI) / 180, o = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
};
const HOME = vec(12.97, 77.59); // Bengaluru
const HOME_YAW = (-77.59 * Math.PI) / 180;
const ROUTES = [[51.5, -0.1], [25.2, 55.3], [35.7, 139.7], [1.35, 103.8], [52.5, 13.4], [-33.9, 151.2], [37.8, -122.4]].map(([lat, lon]) => vec(lat, lon));

// point a fraction s of the way along the great circle, lifted off the surface
const along = (from, to, s) => {
  const angle = Math.acos(from[0] * to[0] + from[1] * to[1] + from[2] * to[2]);
  const i = Math.sin((1 - s) * angle) / Math.sin(angle), j = Math.sin(s * angle) / Math.sin(angle);
  const lift = 1 + Math.sin(Math.PI * s) * angle * 0.12;
  return from.map((v, n) => (v * i + to[n] * j) * lift);
};

/** A slowly swaying dotted globe that the visitor flies into as they scroll. */
export default function Globe() {
  const canvas = useRef(null);

  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, id = 0, lean = 0, spin = 0, speed = 0, held = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = (t) => {
      const p = dive(), pull = p * p;
      const base = Math.min(Math.max(w * 0.4, 290), h * 0.8);
      const R = base * (1 + pull * 6);
      const cx = w / 2, cy = (h * 0.56 + base) * (1 - p) + h * 0.5 * p;
      const yaw = HOME_YAW + (calm ? 0 : Math.sin(t / 9000) * 0.5) + lean + spin;
      if (held === null) { spin += speed; speed *= 0.95; }
      const tilt = 0.6;
      const fade = Math.max(0, Math.min(1, (1 - p) / 0.4)); // globe gives way to the grid

      c.parentElement.classList.toggle("arrived", p > 0.6);
      g.clearRect(0, 0, w, h);
      g.globalAlpha = fade;
      const halo = g.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.12);
      halo.addColorStop(0, "rgba(29,205,159,0.35)");
      halo.addColorStop(1, "rgba(29,205,159,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, w, h);
      g.beginPath();
      g.arc(cx, cy, R, 0, 7);
      g.fillStyle = "#04100c";
      g.fill();
      g.strokeStyle = "rgba(29,205,159,0.6)";
      g.stroke();

      const size = 2 + pull * 3;
      for (const [x, y, z] of DOTS) {
        const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = z * Math.cos(yaw) - x * Math.sin(yaw);
        const y2 = y * Math.cos(tilt) + z1 * Math.sin(tilt), z2 = z1 * Math.cos(tilt) - y * Math.sin(tilt);
        const px = cx + x1 * R, py = cy - y2 * R;
        if (z2 < 0 || py > h || py < 0 || px < 0 || px > w) continue;
        g.fillStyle = `rgba(120,240,205,${0.12 + z2 * 0.55})`;
        g.fillRect(px, py, size, size);
      }

      // data packets leaving home
      const project = ([x, y, z]) => {
        const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = z * Math.cos(yaw) - x * Math.sin(yaw);
        return [cx + x1 * R, cy - (y * Math.cos(tilt) + z1 * Math.sin(tilt)) * R, z1 * Math.cos(tilt) - y * Math.sin(tilt)];
      };
      g.lineWidth = 1;
      ROUTES.forEach((to, n) => {
        g.beginPath();
        let pen = false;
        for (let k = 0; k <= 48; k++) {
          const [px, py, z] = project(along(HOME, to, k / 48));
          if (z < 0) { pen = false; continue; }
          if (pen) g.lineTo(px, py); else g.moveTo(px, py);
          pen = true;
        }
        g.strokeStyle = "rgba(29,205,159,0.3)";
        g.stroke();
        const [px, py, z] = project(along(HOME, to, calm ? 0.5 : (t / 4200 + n / ROUTES.length) % 1));
        if (z < 0) return;
        g.beginPath();
        g.arc(px, py, 2.5, 0, 7);
        g.fillStyle = "#d9fff3";
        g.fill();
      });
      const [hx, hy, hz] = project(HOME);
      if (hz > 0) {
        const beat = calm ? 0.3 : (t / 1800) % 1;
        g.beginPath();
        g.arc(hx, hy, 5 + beat * 18, 0, 7);
        g.strokeStyle = `rgba(29,205,159,${1 - beat})`;
        g.stroke();
        g.beginPath();
        g.arc(hx, hy, 4, 0, 7);
        g.fillStyle = "#1dcd9f";
        g.fill();
      }

      // arrival: the same 40px grid the dashboard sits on
      g.globalAlpha = Math.max(0, (p - 0.6) / 0.4);
      g.fillStyle = "rgba(29,205,159,0.1)";
      for (let x = (w / 2) % 40; x < w; x += 40) g.fillRect(x, 0, 1, h);
      for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 1);
      g.globalAlpha = 1;
      id = requestAnimationFrame(frame);
    };

    const move = (e) => { lean = (e.clientX / window.innerWidth - 0.5) * 0.5; };
    // grab the lower half to spin the planet
    const frameEl = c.parentElement;
    const grab = (e) => { if (e.clientY > window.innerHeight * 0.5 && !e.target.closest("button")) { held = e.clientX; speed = 0; } };
    const drag = (e) => { if (held === null) return; speed = (e.clientX - held) / 250; spin += speed; held = e.clientX; };
    const drop = () => { held = null; };
    frameEl.addEventListener("pointerdown", grab);
    window.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id);
      if (entry.isIntersecting) id = requestAnimationFrame(frame);
    });
    seen.observe(c);
    return () => {
      cancelAnimationFrame(id);
      seen.disconnect();
      frameEl.removeEventListener("pointerdown", grab);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={canvas} className="globe" aria-hidden="true" />;
}
