import { useEffect, useState } from "react";
import { Grid3x3, ArrowDownToLine, Tornado, GitCommitHorizontal, Pause, Play, Maximize, Timer } from "lucide-react";

const pad = (n) => String(n).padStart(2, "0");
const FX = [["life", "Game of Life", Grid3x3], ["gravity", "Drop the name", ArrowDownToLine], ["vortex", "Spin the name", Tornado]];
const MODES = ["24h", "12h", "unix", "binary"];
const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

/** Small live widgets: a clock with several faces, a session timer and controls for the screen. */
export default function Dock({ paused, onPause }) {
  const [now, setNow] = useState(() => new Date());
  const [opened] = useState(() => Date.now());
  const [mode, setMode] = useState(0);
  const [commits, setCommits] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 500);
    return () => clearInterval(id);
  }, []);

  const parts = [now.getHours(), now.getMinutes(), now.getSeconds()];
  const up = Math.max(0, Math.floor((now.getTime() - opened) / 1000));
  const face = {
    "24h": parts.map(pad).join(":"),
    "12h": `${pad(parts[0] % 12 || 12)}:${pad(parts[1])}:${pad(parts[2])} ${parts[0] < 12 ? "AM" : "PM"}`,
    unix: Math.floor(now.getTime() / 1000),
    binary: (
      <span className="bits">
        {parts.map((v, i) => <span key={i}>{[32, 16, 8, 4, 2, 1].map((bit) => <i key={bit} className={v & bit ? "on" : ""} />)}</span>)}
      </span>
    ),
  }[MODES[mode]];

  const commit = () => { send("graph-commit"); setCommits(commits + 1); };
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  // drop focus after a mouse click, so typing on the screen keeps working
  const release = (e) => { if (e.detail) e.target.closest("button")?.blur(); };

  return (
    <div className="dock font-mono" onClick={release}>
      <button className="dock-clock" onClick={() => setMode((mode + 1) % MODES.length)} data-tip={`Clock: ${MODES[mode]} (click to change)`}>{face}</button>
      <span className="dock-up" data-tip="Time on this visit" tabIndex={0}><Timer size={15} />{pad(Math.floor(up / 60))}:{pad(up % 60)}</span>
      <span className="dock-group">
        {FX.map(([key, tip, Icon]) => (
          <button key={key} onClick={() => send("name-fx", key)} data-tip={tip} aria-label={tip}><Icon size={17} /></button>
        ))}
      </span>
      <span className="dock-group">
        <button onClick={commit} data-tip="Add a commit" aria-label="Add a commit"><GitCommitHorizontal size={17} />{commits > 0 && <b>{commits}</b>}</button>
        <button onClick={() => { send("graph-pause", !paused); onPause(!paused); }} data-tip={paused ? "Resume history" : "Pause history"} aria-label={paused ? "Resume history" : "Pause history"}>
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <button onClick={full} data-tip="Full screen" aria-label="Full screen"><Maximize size={17} /></button>
      </span>
    </div>
  );
}
