import { useEffect, useRef } from "react";
import { dive } from "./dive";

/**
 * Words built from 0s and 1s. Bits flee the cursor, a click sends a shockwave,
 * and they regroup into the next word whenever `word` changes.
 */
export default function NameField({ word, color }) {
  const canvas = useRef(null);
  const api = useRef(null);

  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let bits = [], sprites = [], w = 0, h = 0, id = 0, last = ["", "#fff"];

    const shape = (text, tint) => {
      last = [text, tint];
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = w < 700 ? 4 : 5;

      // one small image per digit is far cheaper than fillText every frame
      sprites = ["0", "1"].map((digit) => {
        const s = document.createElement("canvas");
        s.width = s.height = gap * 2 * dpr;
        const p = s.getContext("2d");
        p.scale(dpr, dpr);
        p.font = `bold ${gap + 3}px monospace`;
        p.fillStyle = tint;
        p.textAlign = "center";
        p.textBaseline = "middle";
        p.fillText(digit, gap, gap);
        return s;
      });

      // draw the word off screen, then keep the points that have ink
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true });
      const lines = w < 700 ? text.split(" ") : [text];
      o.font = "900 100px system-ui, sans-serif";
      const widest = Math.max(...lines.map((l) => o.measureText(l).width));
      const size = Math.min((w * 0.9 * 100) / widest, (h * 0.3) / lines.length, 170);
      o.font = `900 ${size}px system-ui, sans-serif`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      lines.forEach((l, i) => o.fillText(l, w / 2, h * 0.25 + (i - (lines.length - 1) / 2) * size));
      const data = o.getImageData(0, 0, w, h).data;
      const points = [];
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap)
          if (data[(y * w + x) * 4 + 3] > 128) points.push([x, y]);

      bits = points.map(([tx, ty], i) => {
        const b = bits[i] || { x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0 };
        return Object.assign(b, { tx, ty, gap, d: Math.random() < 0.5 ? 0 : 1 });
      });
    };

    let fx = null; // { type, start, cells, stepped }
    const run = (e) => {
      if (calm) return;
      const type = e.detail, gap = bits[0]?.gap || 5;
      fx = { type, start: performance.now(), stepped: 0 };
      if (type === "life") fx.cells = new Set(bits.filter(() => Math.random() < 0.55).map((b) => `${Math.round(b.tx / gap)},${Math.round(b.ty / gap)}`));
      if (type === "gravity") bits.forEach((b) => { b.vx = (Math.random() - 0.5) * 3; b.vy = -Math.random() * 3; });
    };

    // Conway's rules: a cell is born with 3 neighbours and survives with 2 or 3
    const evolve = (cells) => {
      const near = new Map();
      for (const key of cells) {
        const [x, y] = key.split(",").map(Number);
        for (let dx = -1; dx <= 1; dx++)
          for (let dy = -1; dy <= 1; dy++)
            if (dx || dy) near.set(`${x + dx},${y + dy}`, (near.get(`${x + dx},${y + dy}`) || 0) + 1);
      }
      return new Set([...near].filter(([key, count]) => count === 3 || (count === 2 && cells.has(key))).map(([key]) => key));
    };

    const frame = () => {
      g.clearRect(0, 0, w, h);
      const p = dive();
      g.globalAlpha = Math.max(0, 1 - p * 1.5);
      const age = fx ? performance.now() - fx.start : 0;
      if (fx && age > { life: 9000, gravity: 3500, vortex: 5000 }[fx.type]) fx = null;
      if (fx?.type === "life") {
        const gap = bits[0]?.gap || 5;
        if (age - fx.stepped > 130) { fx.cells = evolve(fx.cells); fx.stepped = age; }
        for (const key of fx.cells) {
          const [x, y] = key.split(",").map(Number);
          g.drawImage(sprites[(x + y) & 1], x * gap - gap, y * gap - gap, gap * 2, gap * 2);
        }
        id = requestAnimationFrame(frame);
        return;
      }
      for (const b of bits) {
        let tx = b.tx, ty = b.ty;
        if (fx?.type === "vortex") {
          // inner digits turn faster than outer ones, which winds them into a spiral
          const rx = b.tx - w / 2, ry = b.ty - h * 0.25, r = Math.hypot(rx, ry);
          const a = Math.atan2(ry, rx) + (age / 1000) * (500 / (r + 90));
          tx = w / 2 + Math.cos(a) * r * 0.55;
          ty = h * 0.25 + Math.sin(a) * r * 0.3;
        }
        if (calm) { b.x = b.tx; b.y = b.ty; }
        const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 90 && d > 0 && !calm) { b.vx += (dx / d) * (90 - d) * 0.06; b.vy += (dy / d) * (90 - d) * 0.06; }
        if (fx?.type === "gravity") {
          b.vy += 0.5;
          if (b.y > h - 12 && b.vy > 0) { b.y = h - 12; b.vy *= -0.45; b.vx *= 0.8; }
        } else {
          b.vx = (b.vx + (tx - b.x) * 0.025) * 0.84;
          b.vy = (b.vy + (ty - b.y) * 0.025) * 0.84;
        }
        b.x += b.vx; b.y += b.vy;
        if (Math.random() < 0.002) b.d = 1 - b.d;
        // while diving, every digit flies outwards at its own speed, like passing stars
        b.z ??= 0.3 + Math.random();
        const k = 1 + p * p * 9 * b.z, s = b.gap * (1 + p * 3 * b.z);
        g.drawImage(sprites[b.d], w / 2 + (b.x - w / 2) * k - s, h * 0.25 + (b.y - h * 0.25) * k - s, s * 2, s * 2);
      }
      id = requestAnimationFrame(frame);
    };

    const at = (e) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const away = () => { mouse.x = mouse.y = -999; };
    const blast = (e) => {
      at(e);
      bits.forEach((b) => {
        const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 320 - d) * 0.09;
        b.vx += (dx / d) * force; b.vy += (dy / d) * force;
      });
    };
    const resize = () => shape(...last);
    window.addEventListener("name-fx", run);
    c.addEventListener("pointermove", at);
    c.addEventListener("pointerleave", away);
    c.addEventListener("pointerup", away);
    c.addEventListener("pointerdown", blast);
    window.addEventListener("resize", resize);
    // stop drawing once scrolled past, so the dashboard scrolls freely
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id);
      if (entry.isIntersecting) id = requestAnimationFrame(frame);
    });
    api.current = shape;
    seen.observe(c);

    return () => {
      cancelAnimationFrame(id);
      seen.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("name-fx", run);
      c.removeEventListener("pointermove", at);
      c.removeEventListener("pointerleave", away);
      c.removeEventListener("pointerup", away);
      c.removeEventListener("pointerdown", blast);
    };
  }, []);

  useEffect(() => { api.current(word, color); }, [word, color]);

  return <canvas ref={canvas} className="name-field" aria-hidden="true" />;
}
