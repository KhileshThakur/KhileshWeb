import { useEffect, useRef, useState } from "react";

const SIZE = 20;
const CELL = 18;
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };

export default function SnakeGame({ onClose }) {
  const canvas = useRef(null);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [round, setRound] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem("snakeBest")) || 0);
  const turn = useRef(() => {});

  useEffect(() => {
    const g = canvas.current.getContext("2d");
    let snake = [[8, 10], [7, 10]];
    let dir = [1, 0];
    let next = dir;
    let food = [14, 10];
    let points = 0;
    setScore(0);
    setOver(false);

    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const paint = ([x, y], color) => { g.fillStyle = color; g.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2); };
    const draw = () => {
      g.clearRect(0, 0, SIZE * CELL, SIZE * CELL);
      snake.forEach((part, i) => paint(part, i ? "#148f6d" : "#1dcd9f"));
      paint(food, "#facc15");
    };

    turn.current = (key) => {
      const d = DIRS[key];
      if (d && (d[0] !== -dir[0] || d[1] !== -dir[1])) next = d; // no reversing into yourself
    };
    const onKey = (e) => { if (DIRS[e.key]) { e.preventDefault(); turn.current(e.key); } };
    window.addEventListener("keydown", onKey);

    const loop = setInterval(() => {
      dir = next;
      const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
      const hit = head.some((v) => v < 0 || v >= SIZE) || snake.slice(0, -1).some((p) => same(p, head));
      if (hit) { clearInterval(loop); setOver(true); return; }
      snake.unshift(head);
      if (same(head, food)) {
        points += 1;
        setScore(points);
        setBest((b) => { const top = Math.max(b, points); localStorage.setItem("snakeBest", top); return top; });
        do food = [Math.floor(Math.random() * SIZE), Math.floor(Math.random() * SIZE)];
        while (snake.some((p) => same(p, food)));
      } else snake.pop();
      draw();
    }, 120);

    draw();
    return () => { clearInterval(loop); window.removeEventListener("keydown", onKey); };
  }, [round]);

  return (
    <div className="term-backdrop" onClick={onClose}>
      <div className="game-window font-mono" role="dialog" aria-label="Snake game" onClick={(e) => e.stopPropagation()}>
        <div className="game-head">
          <span>SNAKE · {score} · best {best}</span>
          <button onClick={onClose} aria-label="Close game">×</button>
        </div>
        <canvas ref={canvas} width={SIZE * CELL} height={SIZE * CELL} />
        {over && <button onClick={() => setRound((r) => r + 1)}>Game over — play again</button>}
        <div className="game-pad">
          {["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].map((k, i) => (
            <button key={k} onClick={() => turn.current(k)} aria-label={k}>{"←↑↓→"[i]}</button>
          ))}
        </div>
        <small>Arrow keys or WASD · Esc to quit</small>
      </div>
    </div>
  );
}
