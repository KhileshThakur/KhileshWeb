import { useEffect, useState } from "react";
import { Maximize, Volume2, RotateCcw, X, MonitorCog, Wrench, NotebookPen, Cpu, Network } from "lucide-react";
import { Toolbox } from "./Toolbox";
import DeviceInfo from "./DeviceInfo";
import SiteMap from "./SiteMap";

const TABS = [
  ["display", "Display", MonitorCog],
  ["tools", "Toolbox", Wrench],
  ["notes", "Notes", NotebookPen],
  ["system", "System", Cpu],
  ["map", "Site map", Network],
];

const GROUPS = [
  {
    title: "Screen",
    toggles: [["mono", "Monochrome"], ["crt", "CRT scanlines"]],
    sliders: [["text", "Text size", 85, 120], ["dim", "Night dim", 0, 60], ["warm", "Warm light", 0, 60]],
  },
  {
    title: "Sound and motion",
    toggles: [["sound", "Click sound"], ["ripple", "Click ripple"], ["calm", "Reduce motion"], ["idle", "Matrix screensaver after 1 min"]],
    sliders: [["volume", "Click volume", 0, 100]],
  },
  {
    title: "Play with the page",
    toggles: [["crosshair", "Cursor tracker"], ["outline", "Outline every element"], ["edit", "Edit page text"]],
    sliders: [],
  },
];

/** Live frames-per-second graph plus page load facts. */
function Monitor() {
  const [samples, setSamples] = useState(() => Array(30).fill(0));

  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let id;
    const loop = (t) => {
      frames += 1;
      if (t - last >= 500) {
        const fps = Math.round((frames * 1000) / (t - last));
        setSamples((s) => [...s.slice(1), fps]);
        frames = 0;
        last = t;
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  const load = Math.round(performance.getEntriesByType("navigation")[0]?.duration || 0);
  const memory = performance.memory ? `${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB` : "n/a";

  return (
    <div className="hud-box">
      <small>LIVE PERFORMANCE · {samples.at(-1)} FPS</small>
      <div className="hud-graph">
        {samples.map((fps, i) => <i key={i} style={{ height: `${Math.min(100, (fps / 60) * 100)}%` }} />)}
      </div>
      <small>LOAD {load} ms · MEMORY {memory} · NODES {document.getElementsByTagName("*").length}</small>
    </div>
  );
}

export default function ControlPanel({ settings, onChange, onTest, onReset, sections, visited, here, onGo, onClose }) {
  const [tab, setTab] = useState("display");
  const [note, setNote] = useState(() => localStorage.getItem("note") || "");
  const save = (value) => { setNote(value); localStorage.setItem("note", value); };
  const fullScreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());

  return (
    <div className="term-backdrop" onClick={onClose}>
      <section className="hud font-mono" role="dialog" aria-label="Control center" onClick={(e) => e.stopPropagation()}>
        <header className="hud-head">
          <h2>Control center</h2>
          <button onClick={onClose} aria-label="Close panel"><X size={16} /></button>
        </header>

        <nav className="hud-nav">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
              <Icon size={16} />{label}
            </button>
          ))}
        </nav>

        <div className="hud-main">
          {tab === "display" && (
            <>
              <div className="hud-groups">
                {GROUPS.map(({ title, toggles, sliders }) => (
                  <div key={title} className="hud-box">
                    <h3>{title}</h3>
                    {toggles.map(([key, label]) => (
                      <button key={key} className="hud-switch" role="switch" aria-checked={settings[key]} onClick={() => onChange(key, !settings[key])}>
                        {label}<i />
                      </button>
                    ))}
                    {sliders.map(([key, label, min, max]) => (
                      <label key={key}>
                        <span>{label}<b>{settings[key]}%</b></span>
                        <input type="range" min={min} max={max} value={settings[key]} onChange={(e) => onChange(key, Number(e.target.value))} />
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <div className="hud-actions">
                <button onClick={onTest}><Volume2 size={14} /> Test sound</button>
                <button onClick={fullScreen}><Maximize size={14} /> Full screen</button>
                <button onClick={onReset}><RotateCcw size={14} /> Reset settings</button>
              </div>
            </>
          )}
          {tab === "tools" && <Toolbox />}
          {tab === "notes" && (
            <textarea className="hud-note" value={note} onChange={(e) => save(e.target.value)} placeholder="Jot something down. It stays in this browser." aria-label="Scratchpad" />
          )}
          {tab === "system" && <div className="hud-system"><DeviceInfo /><Monitor /></div>}
          {tab === "map" && <SiteMap sections={sections} visited={visited} here={here} onGo={onGo} />}
        </div>
      </section>
    </div>
  );
}
