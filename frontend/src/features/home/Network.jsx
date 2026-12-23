import { useEffect, useRef } from "react";

/** Drifting nodes that link to each other and to the mouse. */
export default function Network() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext("2d");
    const mouse = { x: -999, y: -999 };
    let nodes = [];
    let frame;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      nodes = Array.from({ length: Math.min(80, Math.floor(canvas.width / 18)) }, () => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      }));
    };
    const link = (a, b, max) => {
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > max) return;
      g.strokeStyle = `rgba(29,205,159,${0.35 * (1 - d / max)})`;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    };
    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (window.scrollY > window.innerHeight) return; // hidden once unlocked
      g.clearRect(0, 0, canvas.width, canvas.height);
      nodes.forEach((n, i) => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
        g.fillStyle = "rgba(29,205,159,0.6)";
        g.fillRect(n.x - 1, n.y - 1, 2, 2);
        nodes.slice(i + 1).forEach((m) => link(n, m, 120));
        link(n, mouse, 180);
      });
    };
    const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="boot-net" aria-hidden="true" />;
}
