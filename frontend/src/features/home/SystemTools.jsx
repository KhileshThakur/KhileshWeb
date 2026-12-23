import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { OPEN_PALETTE_EVENT } from "../../components/ui/CommandPalette";
import { NAV_COMMANDS } from "../../config/navigation";
import { isMuted, setMuted } from "../../hooks/useSound";
import useToast from "../../hooks/useToast";
import SnakeGame from "./SnakeGame";

const PAGES = ["developer", "designer", "blogger", "creator", "profile", "admin"];
const GITHUB_USER = "KhileshThakur";
const EMAIL = "omthakur6640@gmail.com";
const FOCUS_SECONDS = 25 * 60;
export const OPEN_PANEL_EVENT = "open-control-center";
const COMMANDS = ["help", "about", "whoami", "skills", "experience", "repos", "links", "open", "neofetch", "snake", "email", "focus", "matrix", "crt", "sound", "sudo hire-me", "date", "history", "clear", "exit"];

const pad = (n) => String(n).padStart(2, "0");

// Public GitHub data, fetched only when the panel or `repos` needs it
let repoCache;
const getRepos = () =>
  (repoCache ||= fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=4`)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch((err) => { repoCache = null; throw err; }));

function MatrixRain({ onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const g = c.getContext("2d");
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    const drops = Array(Math.ceil(c.width / 16)).fill(0).map(() => Math.random() * -50);
    const draw = setInterval(() => {
      g.fillStyle = "rgba(0,0,0,0.08)";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#1dcd9f";
      g.font = "15px monospace";
      drops.forEach((y, i) => {
        g.fillText(String.fromCharCode(0x30a0 + Math.random() * 96), i * 16, y * 16);
        drops[i] = y * 16 > c.height && Math.random() > 0.97 ? 0 : y + 1;
      });
    }, 45);
    const stop = setTimeout(onDone, 7000);
    return () => { clearInterval(draw); clearTimeout(stop); };
  }, [onDone]);
  return <canvas ref={ref} className="matrix" onClick={onDone} />;
}

function ControlPanel({ actions, muted, crt, focus, onClose }) {
  const [now, setNow] = useState(() => new Date());
  const [repos, setRepos] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000);
    getRepos().then(setRepos).catch(() => setFailed(true));
    return () => clearInterval(tick);
  }, []);

  const up = Math.floor(performance.now() / 1000);
  const stats = [
    ["Bengaluru", now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" })],
    ["Session", `${pad(Math.floor(up / 60))}:${pad(up % 60)}`],
    ["Network", navigator.onLine ? "Online" : "Offline"],
    ["Viewport", `${window.innerWidth}×${window.innerHeight}`],
  ];
  const buttons = [
    ["Terminal", "`", actions.terminal],
    ["Search", "Ctrl K", actions.search],
    ["Play Snake", "game", actions.snake],
    ["Focus timer", focus === null ? "25 min" : `${pad(Math.floor(focus / 60))}:${pad(focus % 60)} · stop`, actions.focus],
    ["Copy email", "clipboard", actions.email],
    ["Matrix rain", "7 sec", actions.matrix],
    ["CRT lines", crt ? "on" : "off", actions.crt],
    ["Sound", muted ? "off" : "on", actions.sound],
  ];

  return (
    <aside className="control-panel font-mono" aria-label="Control center">
      <header>
        <span>CONTROL CENTER</span>
        <button onClick={onClose} aria-label="Close panel">×</button>
      </header>

      <h4>System</h4>
      <div className="cp-grid">
        {stats.map(([label, value]) => <div key={label}><small>{label}</small>{value}</div>)}
      </div>

      <h4>Actions</h4>
      {buttons.map(([label, hint, onClick]) => (
        <button key={label} className="cp-action" onClick={onClick}>{label}<kbd>{hint}</kbd></button>
      ))}

      <h4>Latest on GitHub</h4>
      {failed && <p>GitHub is unavailable right now.</p>}
      {!failed && !repos && <p>Fetching…</p>}
      {repos?.map((r) => (
        <a key={r.id} className="cp-repo" href={r.html_url} target="_blank" rel="noreferrer">
          <strong>{r.name}</strong>
          <small>{r.language || "—"} · ★ {r.stargazers_count}</small>
        </a>
      ))}
    </aside>
  );
}

function Terminal({ profile, actions, onClose }) {
  const navigate = useNavigate();
  const [lines, setLines] = useState([{ out: "KhileshOS 4.5 — type 'help' to see commands. Tab completes, ↑ recalls." }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [big, setBig] = useState(false);
  const end = useRef(null);
  const field = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [lines]);

  const print = (out) => setLines((l) => [...l, { out }]);

  const run = (e) => {
    e.preventDefault();
    const text = input.trim();
    const [cmd = "", arg = ""] = text.toLowerCase().split(/\s+/);
    setInput("");
    if (!cmd) return;
    setHistory((h) => [...h, text]);
    setCursor(history.length + 1);
    if (cmd === "clear") return setLines([]);
    if (cmd === "exit") return onClose();
    setLines((l) => [...l, { cmd: text }]);
    if (cmd === "open" && PAGES.includes(arg)) { onClose(); return navigate(`/${arg}`); }
    if (cmd === "matrix") return actions.matrix();
    if (cmd === "snake") { onClose(); return actions.snake(); }
    if (cmd === "email") { actions.email(); return print(EMAIL); }
    if (cmd === "focus") { actions.focus(); return print("Focus timer toggled. See the Control Center."); }
    if (cmd === "crt") { actions.crt(); return print("CRT effect toggled."); }
    if (cmd === "sound") { actions.sound(); return print("Sound toggled."); }
    if (cmd === "sudo" && arg === "hire-me") {
      window.location.href = "mailto:omthakur6640@gmail.com?subject=Let's%20work%20together";
      return print("Access granted. Opening your mail app…");
    }
    if (cmd === "repos") {
      return getRepos()
        .then((r) => print(r.map((x) => `${x.name}  (${x.language || "—"})  ${x.html_url}`).join("\n")))
        .catch(() => print("GitHub is unavailable right now."));
    }

    const s = profile?.sections || {};
    const name = profile?.header?.name || "Khilesh";
    const role = profile?.header?.role || "Developer";
    const bar = (v) => "█".repeat(Math.round(v / 5)).padEnd(20, "░");
    print({
      help: COMMANDS.join("   ") + `\nopen <${PAGES.join("|")}>`,
      about: s.manifesto?.paragraphs?.join("\n") || "No bio loaded.",
      whoami: `${name} — ${role}`,
      skills: s.skills?.items?.map((k) => `${k.name.padEnd(16)} ${bar(k.val)} ${k.val}%`).join("\n") || "No skills loaded.",
      experience: s.experience?.items?.map((j) => `${j.date}  ${j.role} @ ${j.company}`).join("\n") || "No experience loaded.",
      links: NAV_COMMANDS.filter((c) => c.href).map((c) => `${c.label.padEnd(10)} ${c.href}`).join("\n"),
      neofetch: `${name}@workstation\n----------------\nRole    : ${role}\nStack   : ${s.techStack?.items?.map((t) => t.title).join(", ") || "—"}\nScreen  : ${window.innerWidth}x${window.innerHeight}\nCores   : ${navigator.hardwareConcurrency || "?"}`,
      history: [...history, text].join("\n"),
      date: new Date().toString(),
      open: `Usage: open <${PAGES.join("|")}>`,
    }[cmd] ?? `command not found: ${cmd}`);
  };

  const onKey = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(history.length, Math.max(0, cursor + (e.key === "ArrowUp" ? -1 : 1)));
      setCursor(next);
      setInput(history[next] || "");
    } else if (e.key === "Tab" && input) {
      const match = [...COMMANDS, ...PAGES.map((p) => `open ${p}`)].find((c) => c.startsWith(input.toLowerCase()));
      if (match) { e.preventDefault(); setInput(match); }
    }
  };

  return (
    <div className="term-backdrop" onClick={onClose}>
      <div className={`term-window font-mono ${big ? "big" : ""}`} role="dialog" aria-label="Terminal" onClick={(e) => e.stopPropagation()}>
        <div className="term-bar">
          <button className="dot red" onClick={onClose} aria-label="Close" />
          <button className="dot yellow" onClick={() => setBig(false)} aria-label="Restore size" />
          <button className="dot green" onClick={() => setBig(true)} aria-label="Maximize" />
          <span>khilesh@workstation: ~</span>
        </div>
        <div className="term-body" onClick={() => field.current?.focus()}>
          {lines.map((l, i) => l.cmd
            ? <div key={i}><b>➜ ~</b> {l.cmd}</div>
            : <pre key={i}>{l.out}</pre>)}
          <form onSubmit={run} ref={end}>
            <b>➜ ~</b>
            <input ref={field} autoFocus spellCheck={false} autoComplete="off" value={input}
              onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} aria-label="Command" />
          </form>
        </div>
      </div>
    </div>
  );
}

export default function SystemTools({ profile }) {
  const [terminal, setTerminal] = useState(false);
  const [panel, setPanel] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [crt, setCrt] = useState(false);
  const [muted, setMutedState] = useState(isMuted);
  const [snake, setSnake] = useState(false);
  const [focus, setFocus] = useState(null); // seconds left, or null when off
  const toast = useToast();
  const stopMatrix = useCallback(() => setMatrix(false), []);

  // One tick per second while the focus timer is running
  useEffect(() => {
    if (focus === null) return;
    const id = setTimeout(() => {
      if (focus > 1) return setFocus(focus - 1);
      setFocus(null);
      toast.success("Focus session complete. Take a break!");
    }, 1000);
    return () => clearTimeout(id);
  }, [focus, toast]);

  useEffect(() => {
    const open = () => setPanel(true);
    const openTerm = () => setTerminal(true);
    window.addEventListener(OPEN_PANEL_EVENT, open);
    window.addEventListener("open-terminal", openTerm);
    return () => {
      window.removeEventListener(OPEN_PANEL_EVENT, open);
      window.removeEventListener("open-terminal", openTerm);
    };
  }, []);

  const actions = {
    snake: () => { setPanel(false); setTerminal(false); setSnake(true); },
    focus: () => setFocus((f) => (f === null ? FOCUS_SECONDS : null)),
    email: () => navigator.clipboard.writeText(EMAIL)
      .then(() => toast.success("Email copied"))
      .catch(() => toast.error(`Copy failed. Email: ${EMAIL}`)),
    terminal: () => { setPanel(false); setTerminal(true); },
    search: () => { setPanel(false); window.dispatchEvent(new Event(OPEN_PALETTE_EVENT)); },
    matrix: () => { setPanel(false); setTerminal(false); setMatrix(true); },
    crt: () => setCrt((v) => !v),
    sound: () => { setMuted(!muted); setMutedState(!muted); },
  };

  // ` toggles the terminal, Esc closes whatever is open
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { setTerminal(false); setPanel(false); setMatrix(false); setSnake(false); }
      if (e.key !== "`") return;
      setSnake(false);
      if (/INPUT|TEXTAREA/.test(e.target.tagName) && !e.target.closest(".term-window")) return;
      e.preventDefault();
      setPanel(false);
      setTerminal((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Portal: keeps fixed elements relative to the screen, not an animated parent
  return createPortal(
    <div className="system-tools">
      {snake && <SnakeGame onClose={() => setSnake(false)} />}
      {panel && <ControlPanel actions={actions} muted={muted} crt={crt} focus={focus} onClose={() => setPanel(false)} />}
      {terminal && <Terminal profile={profile} actions={actions} onClose={() => setTerminal(false)} />}
      {matrix && <MatrixRain onDone={stopMatrix} />}
      {crt && <div className="crt" />}
    </div>,
    document.body
  );
}
