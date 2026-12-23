import { useEffect, useRef, useState } from "react";
import { Bug, Play } from "lucide-react";

const EFFECTS = {
  life: "Conway’s Game of Life, seeded by the name",
  gravity: "gravity and bounce, simulated per digit",
  vortex: "differential rotation, like a galaxy",
};
const TOKENS = ["=>", "{ }", "&&", "</>", "++", "!==", "0x1F", "();", "??", "git"];

/** Small coding toys around the globe. `say` makes the name's digits spell something. */
export default function Gadgets({ say }) {
  const [now, setNow] = useState(() => new Date());
  const [bits, setBits] = useState([0, 1, 0, 0, 1, 0, 1, 1]); // "K"
  const [bug, setBug] = useState({ x: 8, y: 45, turn: 90, dead: false });
  const [fixed, setFixed] = useState(0);
  const [pops, setPops] = useState([]);
  const [building, setBuilding] = useState(false);
  const root = useRef(null);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 1000);
    // the bug wanders along the sides, clear of the name
    const walk = setInterval(() => setBug((b) => {
      if (b.dead) return b;
      const left = b.x < 50;
      const x = left ? 3 + Math.random() * 14 : 80 + Math.random() * 14;
      const y = 40 + Math.random() * 32;
      return { x, y, turn: (Math.atan2(y - b.y, x - b.x) * 180) / Math.PI + 90, dead: false };
    }), 2200);
    // every click leaves a bit of syntax behind
    const frame = root.current.parentElement;
    const pop = (e) => {
      const r = frame.getBoundingClientRect();
      const item = { id: e.timeStamp, x: e.clientX - r.left, y: e.clientY - r.top, text: TOKENS[Math.floor(Math.random() * TOKENS.length)] };
      setPops((p) => [...p.slice(-8), item]);
    };
    frame.addEventListener("pointerdown", pop);
    const pending = timers.current;
    return () => { clearInterval(clock); clearInterval(walk); pending.forEach(clearTimeout); frame.removeEventListener("pointerdown", pop); };
  }, []);

  const squash = () => {
    if (bug.dead) return;
    setBug((b) => ({ ...b, dead: true }));
    setFixed((n) => n + 1);
    later(() => setBug((b) => ({ ...b, x: b.x < 50 ? 90 : 6, dead: false })), 2500);
  };

  const build = () => {
    setBuilding(true);
    say("COMPILING", 1400);
    later(() => { say("BUILD PASSED", 2200); setBuilding(false); }, 1400);
  };

  const [running, setRunning] = useState("");
  const note = useRef(null);
  const fx = (type) => {
    window.dispatchEvent(new CustomEvent("name-fx", { detail: type }));
    setRunning(EFFECTS[type]);
    clearTimeout(note.current);
    note.current = setTimeout(() => setRunning(""), 5000);
  };

  const value = parseInt(bits.join(""), 2);
  const char = value > 32 && value < 127 ? String.fromCharCode(value) : "·";
  const clock = [now.getHours(), now.getMinutes(), now.getSeconds()];

  return (
    <div className="gadgets font-mono" ref={root}>
      <div className="bin-clock" title={now.toLocaleTimeString("en-GB")} aria-label={now.toLocaleTimeString("en-GB")} tabIndex={0}>
        {clock.map((part, i) => (
          <div key={i}>{[32, 16, 8, 4, 2, 1].map((n) => <i key={n} className={part & n ? "on" : ""} />)}</div>
        ))}
        <span>{now.toLocaleTimeString("en-GB")}</span>
      </div>

      <p className={running ? "type-hint" : "type-hint idle"} aria-live="polite">{running || "type anything, or type life and press Enter"}</p>

      <button className={`crawler ${bug.dead ? "dead" : ""}`} style={{ left: `${bug.x}%`, top: `${bug.y}%` }} onClick={squash} aria-label="Squash the bug">
        {bug.dead ? "fixed!" : <Bug size={26} style={{ transform: `rotate(${bug.turn}deg)` }} />}
      </button>

      <div className="byte">
        <div>
          {bits.map((bit, i) => (
            <button key={i} aria-pressed={!!bit} aria-label={`Bit ${7 - i}`} onClick={() => setBits((b) => b.map((v, n) => (n === i ? 1 - v : v)))}>{bit}</button>
          ))}
        </div>
        <p><b>{char}</b> dec {value}, hex {value.toString(16).padStart(2, "0").toUpperCase()}</p>
      </div>

      <div className="build">
        <div className="fx">
          {Object.keys(EFFECTS).map((type) => <button key={type} onClick={() => fx(type)}>{type}()</button>)}
        </div>
        <button onClick={build} disabled={building}><Play size={14} /> {building ? "building…" : "npm run build"}</button>
        <p>bugs squashed: {fixed}</p>
      </div>

      {pops.map((p) => <span key={p.id} className="pop" style={{ left: p.x, top: p.y }}>{p.text}</span>)}
    </div>
  );
}
