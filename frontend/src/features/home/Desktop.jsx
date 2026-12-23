import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const CODE = `const khilesh = {
  builds: "full stack",
  uses: ["React", "Node"],
  ships: () => "daily",
};

khilesh.ships();`;
const POST = `# Notes from the build

Today I broke prod,
fixed it, and wrote
down how.

- roadmaps
- snippets`;

// loops through the text: type it, hold, start again
const typed = (text, tick) => text.slice(0, tick % (text.length + 70));

const Code = ({ tick }) => <pre>{typed(CODE, tick)}<i /></pre>;
const Post = ({ tick }) => <pre>{typed(POST, tick)}<i /></pre>;

const Design = () => (
  <svg viewBox="0 0 200 140" aria-hidden="true">
    <rect className="draw" pathLength="1" x="18" y="22" width="82" height="82" rx="14" />
    <circle className="draw d2" pathLength="1" cx="128" cy="76" r="42" />
    <path className="draw d3" pathLength="1" d="M100 126 L142 24 L184 126 Z" />
    {[[18, 22], [100, 22], [18, 104], [100, 104]].map(([x, y]) => <rect key={`${x}${y}`} className="handle" x={x - 3} y={y - 3} width="6" height="6" />)}
  </svg>
);

const Sketch = () => (
  <svg viewBox="0 0 200 140" aria-hidden="true">
    <path className="draw" pathLength="1" d="M10 118 L62 52 L90 88 L124 40 L190 118 Z" />
    <path className="draw d2" pathLength="1" d="M160 18 a14 14 0 1 1 -1 0" />
    <path className="draw d3" pathLength="1" d="M22 130 q20 -10 40 0 t40 0 t40 0 t40 0" />
  </svg>
);

const WINDOWS = [
  { path: "developer", file: "developer.js", color: "#1dcd9f", Body: Code },
  { path: "designer", file: "designer.fig", color: "#c084fc", Body: Design },
  { path: "blogger", file: "blogger.md", color: "#f472b6", Body: Post },
  { path: "creator", file: "creator.sketch", color: "#22d3ee", Body: Sketch },
];

/** Four live app windows that open one by one. Drag them, or open one. */
export default function Desktop() {
  const navigate = useNavigate();
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [mouse] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (calm) return;
    const id = setInterval(() => { if (window.scrollY < window.innerHeight) setTick((t) => t + 1); }, 55);
    return () => clearInterval(id);
  }, [calm]);

  return (
    <div className="desk">
      {WINDOWS.map(({ path, file, color, Body }, i) => (
        <motion.section
          key={path}
          className="win"
          style={{ "--c": color }}
          initial={calm ? false : { opacity: 0, scale: 0.6, y: 60 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.8 + i * 0.9, type: "spring", stiffness: 220, damping: 20 }}
          drag={mouse}
          dragSnapToOrigin
          whileDrag={{ scale: 1.05, zIndex: 5 }}
          onDoubleClick={() => navigate(`/${path}`)}
        >
          <header>
            <span>{file}</span>
            <Link to={`/${path}`} aria-label={`Open ${path}`} title={`Open ${path}`}><ArrowUpRight size={16} /></Link>
          </header>
          <div className="win-body">
            {/* text starts typing when its window has opened */}
            <Body tick={calm ? CODE.length : Math.max(0, tick - 20 - i * 16)} />
          </div>
        </motion.section>
      ))}
    </div>
  );
}
