import { useEffect, useRef } from "react";
import { dive } from "./dive";
import { ROLES } from "./roles";

const TURN = 4200; // how long each role holds the stage, in ms
const FORK = 0.05, FLAT = 0.2, BACK = 0.78, MERGE = 0.93;
const clamp = (v) => Math.max(0, Math.min(1, v));
// 0 on main, 1 on the branch. Straight diagonals, like traces on a circuit board.
const away = (f) => Math.min(clamp((f - FORK) / (FLAT - FORK)), clamp((MERGE - f) / (MERGE - BACK)));
const hash = (n) => ((Math.imul(n + 11, 2654435761) >>> 0).toString(16).padStart(8, "0")).slice(0, 7);

/**
 * A git history drawn as a live circuit: each role branches off main, commits,
 * and merges back. Hover a commit to inspect it, click to add your own.
 */
export default function MergeGraph({ onRole }) {
  const canvas = useRef(null);

  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -99, y: -99 };
    let w = 0, h = 0, id = 0, last = null, shown = -1, paused = false;
    let now = 4.3; // begin a few turns in, so there is already a history on screen
    let mine = []; // commits added by the visitor: { at, role }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const line = (points, color, width = 2.5) => {
      g.beginPath();
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = color;
      // wide faint pass, then the bright core: a cheap neon glow
      const alpha = g.globalAlpha;
      g.globalAlpha = alpha * 0.08;
      g.lineWidth = width * 4;
      g.stroke();
      g.globalAlpha = alpha;
      g.lineWidth = width;
      g.stroke();
    };

    const node = (x, y, color, r = 5) => {
      g.save();
      g.translate(x, y);
      g.rotate(Math.PI / 4);
      g.fillStyle = "#040807";
      g.fillRect(-r, -r, r * 2, r * 2);
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.strokeRect(-r, -r, r * 2, r * 2);
      g.fillStyle = color;
      g.fillRect(-r / 3, -r / 3, r / 1.5, r / 1.5);
      g.restore();
    };

    const tag = (text, x, y, color) => {
      const width = g.measureText(text).width + 12;
      g.fillStyle = "rgba(4,10,8,0.92)";
      g.fillRect(x - width / 2, y - 9, width, 18);
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.strokeRect(x - width / 2, y - 9, width, 18);
      g.fillStyle = color;
      g.fillText(text, x, y + 1);
    };

    const frame = (t) => {
      if (!paused && !calm) now += Math.min(64, t - (last ?? t)) / TURN;
      last = t;
      const p = dive();
      const turn = Math.floor(now);
      const at = calm ? turn + 0.95 : now;
      if (turn % 4 !== shown) onRole((shown = turn % 4));

      const small = w < 700;
      const span = Math.max(340, Math.min(w * 0.5, 680)); // pixels per turn
      const head = w * (small ? 0.84 : 0.76);
      const main = h * 0.5, gap = Math.min((h - 30) / 4, 58);
      const x = (time) => head - (at - time) * span;
      const points = (from, to, y) => {
        const list = [];
        for (let f = from; f < to; f += 0.01) list.push(f);
        list.push(to);
        return list.map(y);
      };
      let hover = null;
      const inspect = (nx, ny, color, title, detail) => {
        if (Math.hypot(mouse.x - nx, mouse.y - ny) < 14) hover = { x: nx, y: ny, color, title, detail };
      };

      c.parentElement.classList.toggle("arrived", p > 0.6);
      g.clearRect(0, 0, w, h);
      const fade = Math.max(0, 1 - p * 1.6);
      g.globalAlpha = fade;
      g.font = `${small ? 10 : 11}px "JetBrains Mono", monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";

      line([[0, main], [head, main]], "#4b7c6c", 2);

      for (let n = Math.max(0, turn - Math.ceil(head / span) - 1); n <= turn; n++) {
        const { name, color, lane, commits } = ROLES[n % 4];
        const done = Math.min(1, at - n);
        if (done <= FORK) continue;
        const tip = Math.min(done, MERGE);
        const y = (f) => main + away(f) * lane * gap;
        const branch = (f) => [x(n + f), y(f)];
        line(points(FORK, tip, branch), color, 2);

        // a single light running along the branch
        if (!calm) {
          const [px, py] = branch(FORK + ((now * 1.2) % 1) * (tip - FORK));
          g.fillStyle = "#fff";
          g.fillRect(px - 2, py - 2, 4, 4);
        }

        commits.forEach((message, i) => {
          const f = [0.29, 0.72][i];
          if (done < f) return;
          const [nx, ny] = branch(f);
          node(nx, ny, color);
          inspect(nx, ny, color, message, `${hash(n * 7 + i)} on ${name}`);
        });

        if (done >= MERGE) {
          const mx = x(n + MERGE);
          node(mx, main, color, 6);
          const ring = (now - n - MERGE) * 6; // shockwave as the branch lands
          if (ring < 1 && !calm) {
            g.globalAlpha = fade * (1 - ring);
            g.beginPath();
            g.arc(mx, main, 8 + ring * 40, 0, 7);
            g.strokeStyle = color;
            g.lineWidth = 2;
            g.stroke();
            g.globalAlpha = fade;
          }
          inspect(mx, main, color, `merge ${name}`, `${hash(n * 7 + 5)} into main`);
        } else {
          node(...branch(done), "#fff", 4); // the commit being written
        }

        mine.filter((m) => m.at >= n && m.at < n + 1).forEach((m) => {
          const [nx, ny] = branch(m.at - n);
          node(nx, ny, "#facc15", 5);
          inspect(nx, ny, "#facc15", "your commit", `${hash(Math.floor(m.at * 1000))} on ${name}`);
        });
      }

      node(head, main, "#1dcd9f", 7);

      if (hover) {
        const text = `${hover.title}  ${hover.detail}`;
        const half = g.measureText(text).width / 2 + 8;
        tag(text, Math.max(half, Math.min(w - half, hover.x)), Math.max(10, hover.y - 24), hover.color);
      }
      c.style.cursor = hover ? "help" : "crosshair";

      // history fades out towards the left edge
      g.globalCompositeOperation = "destination-out";
      const edge = g.createLinearGradient(0, 0, w * 0.22, 0);
      edge.addColorStop(0, "#000");
      edge.addColorStop(1, "transparent");
      g.globalAlpha = 1;
      g.fillStyle = edge;
      g.fillRect(0, 0, w * 0.22, h);
      g.globalCompositeOperation = "source-over";
      id = requestAnimationFrame(frame);
    };

    const commit = () => { mine = [...mine.slice(-30), { at: calm ? Math.floor(now) + 0.5 : now }]; };
    const pause = (e) => { paused = e.detail; };
    const move = (e) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const leave = () => { mouse.x = mouse.y = -99; };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("graph-commit", commit);
    window.addEventListener("graph-pause", pause);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerleave", leave);
    c.addEventListener("click", commit);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id);
      last = null;
      if (entry.isIntersecting) id = requestAnimationFrame(frame);
    });
    seen.observe(c);
    return () => {
      cancelAnimationFrame(id);
      seen.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("graph-commit", commit);
      window.removeEventListener("graph-pause", pause);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerleave", leave);
      c.removeEventListener("click", commit);
    };
  }, [onRole]);

  return <canvas ref={canvas} className="merge-graph" aria-label="Animated git history of four roles. Click to add a commit." />;
}
