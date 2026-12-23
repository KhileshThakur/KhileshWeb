import { useCallback, useEffect, useRef, useState } from "react";
import { SquareTerminal } from "lucide-react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { OPEN_PALETTE_EVENT } from "../ui/CommandPalette";
import { NAV_COMMANDS } from "../../config/navigation";
import useSound, { isMuted, setMuted } from "../../hooks/useSound";
import useToast from "../../hooks/useToast";
import useProfile from "../../hooks/useProfile";
import SnakeGame from "./SnakeGame";
import ControlPanel from "./ControlPanel";
import Crosshair from "./Crosshair";
import { ClickRipple, useIdle } from "./Effects";
import { OPEN_PANEL_EVENT, OPEN_TERMINAL_EVENT } from "./ToolButtons";
import "./system-tools.css";

const PAGES = ["developer", "designer", "blogger", "creator", "profile", "admin"];
const EMAIL = "omthakur6640@gmail.com";
const DEFAULTS = { crt: false, crosshair: false, dim: 0, text: 100, ripple: true, idle: false, mono: false, calm: false, outline: false, edit: false, warm: 0, volume: 25 };
const PREFIX = "kd";
const SECTIONS = NAV_COMMANDS.filter((c) => c.to && c.to !== "/admin");
const HELP = [
  ["help", "list all commands"],
  ["about", "short bio"],
  ["whoami", "name and role"],
  ["skills", "skill levels"],
  ["experience", "work history"],
  ["links", "email and social links"],
  ["open <page>", PAGES.join(", ")],
  ["neofetch", "system summary"],
  ["snake", "play Snake"],
  ["email", "copy my email"],
  ["matrix", "matrix rain"],
  ["sudo hire-me", "write me an email"],
  ["lock", "back to the lock screen"],
  ["date", "date and time"],
  ["ls", "list pages"],
  ["cd <page>", "go to a page"],
  ["pwd", "where you are"],
  ["cat <file>", "about, skills or experience"],
  ["git log", "career as commits"],
  ["ping", "time this site's response"],
  ["uptime", "time on this visit"],
  ["echo <text>", "print text"],
  ["color <name>", "green, amber, cyan or pink"],
  ["history", "commands you typed"],
  ["clear", "clear the screen"],
  ["exit", "close the terminal"],
];
const COMMANDS = HELP.map(([name]) => name.split(" <")[0]);
const COLORS = { green: "#1dcd9f", amber: "#ffb000", cyan: "#22d3ee", pink: "#f472b6" };
const CHIPS = ["help", "ls", "git log", "neofetch", "skills", "snake", "matrix"];

const pad = (n) => String(n).padStart(2, "0");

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

function Terminal({ profile, actions, onClose }) {
  const navigate = useNavigate();
  const [lines, setLines] = useState([{ out: "KhileshOS 4.5 — type 'kd help' to see commands. Tab completes, ↑ recalls." }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [big, setBig] = useState(false);
  const [color, setColor] = useState("green");
  const { pathname } = useLocation();
  const end = useRef(null);
  const field = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [lines]);

  const print = (out) => setLines((l) => [...l, { out }]);

  const run = (e) => {
    e.preventDefault();
    exec(input.trim());
  };

  const exec = (text) => {
    const [cmd = "", arg = ""] = text.toLowerCase().replace(/^kd(\s+|$)/, "").split(/\s+/);
    setInput("");
    if (!text) return;
    setHistory((h) => [...h, text]);
    setCursor(history.length + 1);
    if (cmd === "clear") return setLines([]);
    if (cmd === "exit") return onClose();
    if (cmd === "lock") { onClose(); navigate("/"); return window.scrollTo({ top: 0, behavior: "smooth" }); }
    setLines((l) => [...l, { cmd: text }]);
    if (["open", "cd"].includes(cmd) && PAGES.includes(arg)) { onClose(); return navigate(`/${arg}`); }
    if (cmd === "matrix") return actions.matrix();
    if (cmd === "snake") { onClose(); return actions.snake(); }
    if (cmd === "email") { actions.email(); return print(EMAIL); }
    if (cmd === "sudo" && arg === "hire-me") {
      window.location.href = "mailto:omthakur6640@gmail.com?subject=Let's%20work%20together";
      return print("Access granted. Opening your mail app…");
    }
    if (cmd === "echo") return print(text.replace(/^(kd\s+)?echo\s*/i, ""));
    if (cmd === "color" && COLORS[arg]) return setColor(arg);
    if (cmd === "ping") {
      const start = performance.now();
      return fetch("/", { method: "HEAD", cache: "no-store" })
        .then(() => print(`pong: ${Math.round(performance.now() - start)} ms`))
        .catch(() => print("ping failed: offline?"));
    }
    if (cmd === "cat") {
      if (["about", "skills", "experience"].includes(arg)) return exec(arg);
      return print("Usage: cat <about|skills|experience>");
    }
    const s = profile?.sections || {};
    const name = profile?.header?.name || "Khilesh";
    const role = profile?.header?.role || "Developer";
    const bar = (v) => "█".repeat(Math.round(v / 5)).padEnd(20, "░");
    print({
      help: HELP.map(([name, what]) => `${`${PREFIX} ${name}`.padEnd(20)}${what}`).join("\n"),
      "": HELP.map(([name, what]) => `${`${PREFIX} ${name}`.padEnd(20)}${what}`).join("\n"),
      about: s.manifesto?.paragraphs?.join("\n") || "No bio loaded.",
      whoami: `${name} — ${role}`,
      skills: s.skills?.items?.map((k) => `${k.name.padEnd(16)} ${bar(k.val)} ${k.val}%`).join("\n") || "No skills loaded.",
      experience: s.experience?.items?.map((j) => `${j.date}  ${j.role} @ ${j.company}`).join("\n") || "No experience loaded.",
      links: NAV_COMMANDS.filter((c) => c.href).map((c) => `${c.label.padEnd(10)} ${c.href}`).join("\n"),
      neofetch: `${name}@workstation\n----------------\nRole    : ${role}\nStack   : ${s.techStack?.items?.map((t) => t.title).join(", ") || "—"}\nScreen  : ${window.innerWidth}x${window.innerHeight}\nCores   : ${navigator.hardwareConcurrency || "?"}`,
      history: [...history, text].join("\n"),
      date: new Date().toString(),
      ls: PAGES.map((p) => `${p}/`).join("  "),
      cd: `Usage: cd <${PAGES.join("|")}>`,
      pwd: `/home/khilesh${pathname === "/" ? "" : pathname}`,
      git: s.experience?.items?.map((j, i) => `* ${(0xa1f3c9 - i * 4099).toString(16)}  ${j.role} @ ${j.company} (${j.date})`).join("\n") || "No commits loaded.",
      uptime: `up ${Math.floor(performance.now() / 60000)} min ${Math.floor(performance.now() / 1000) % 60} s`,
      color: `Usage: color <${Object.keys(COLORS).join("|")}>`,
      open: `Usage: open <${PAGES.join("|")}>`,
    }[cmd] ?? `command not found: ${cmd}`);
  };

  const onKey = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(history.length, Math.max(0, cursor + (e.key === "ArrowUp" ? -1 : 1)));
      setCursor(next);
      setInput(history[next] || "");
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === "Tab" && input) {
      const typed = input.toLowerCase();
      const prefix = typed.startsWith(`${PREFIX} `) ? `${PREFIX} ` : "";
      const match = [...COMMANDS, ...PAGES.map((p) => `open ${p}`)].find((c) => c.startsWith(typed.slice(prefix.length)));
      if (match) { e.preventDefault(); setInput(prefix + match); }
    }
  };

  return (
    <div className="term-backdrop" onClick={onClose}>
      <div className={`term-window font-mono ${big ? "big" : ""}`} role="dialog" aria-label="Terminal" onClick={(e) => e.stopPropagation()} style={{ "--accent": COLORS[color] }}>
        <div className="term-bar">
          <button className="dot red" onClick={onClose} aria-label="Close" />
          <button className="dot yellow" onClick={() => setBig(false)} aria-label="Restore size" />
          <button className="dot green" onClick={() => setBig(true)} aria-label="Maximize" />
          <span><SquareTerminal size={15} /></span>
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
        <div className="term-chips">
          {CHIPS.map((c) => <button key={c} onClick={() => { exec(c); field.current?.focus(); }}>{c}</button>)}
        </div>
      </div>
    </div>
  );
}

export default function SystemTools() {
  const profile = useProfile().data?.data;
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [visited, setVisited] = useState(() => JSON.parse(localStorage.getItem("visited") || "[]"));
  const [terminal, setTerminal] = useState(false);
  const [panel, setPanel] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULTS, ...JSON.parse(localStorage.getItem("prefs") || "{}"), edit: false }));
  const [muted, setMutedState] = useState(isMuted);
  const [snake, setSnake] = useState(false);
  const toast = useToast();
  const { play } = useSound("/tech-click.mp3", prefs.volume / 100);
  const startMatrix = useCallback(() => setMatrix(true), []);
  useIdle(prefs.idle, startMatrix);

  // One click sound for the whole site; the Control Center switch mutes it
  useEffect(() => {
    window.addEventListener("click", play, true);
    return () => window.removeEventListener("click", play, true);
  }, [play]);
  const stopMatrix = useCallback(() => setMatrix(false), []);


  useEffect(() => {
    const open = () => setPanel(true);
    const openTerm = () => setTerminal(true);
    window.addEventListener(OPEN_PANEL_EVENT, open);
    window.addEventListener(OPEN_TERMINAL_EVENT, openTerm);
    return () => {
      window.removeEventListener(OPEN_PANEL_EVENT, open);
      window.removeEventListener(OPEN_TERMINAL_EVENT, openTerm);
    };
  }, []);

  // Remember which sections this visitor has opened
  useEffect(() => {
    const here = SECTIONS.find((c) => c.to === pathname + hash)
      || SECTIONS.find((c) => c.to === pathname || c.to.startsWith(`${pathname}#`));
    if (!here) return;
    setVisited((seen) => {
      if (seen.includes(here.to)) return seen;
      const updated = [...seen, here.to];
      localStorage.setItem("visited", JSON.stringify(updated));
      return updated;
    });
  }, [pathname, hash]);

  const change = (key, value) => {
    if (key === "sound") { setMuted(!value); return setMutedState(!value); }
    setPrefs((p) => {
      const updated = { ...p, [key]: value };
      localStorage.setItem("prefs", JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    document.documentElement.style.fontSize = `${prefs.text}%`;
    return () => { document.documentElement.style.fontSize = ""; };
  }, [prefs.text]);

  useEffect(() => {
    document.body.classList.toggle("x-outline", prefs.outline);
    document.body.classList.toggle("x-calm", prefs.calm);
    document.designMode = prefs.edit ? "on" : "off";
  }, [prefs.outline, prefs.calm, prefs.edit]);

  const reset = () => {
    localStorage.removeItem("prefs");
    setPrefs(DEFAULTS);
  };

  const go = (to) => { setPanel(false); navigate(to); };
  const copy = (text, done) => navigator.clipboard.writeText(text)
    .then(() => toast.success(done))
    .catch(() => toast.error(`Copy failed: ${text}`));

  const actions = {
    snake: () => { setPanel(false); setTerminal(false); setSnake(true); },
    matrix: () => { setPanel(false); setTerminal(false); setMatrix(true); },
    email: () => copy(EMAIL, "Email copied"),
  };

  // ` toggles the terminal, Esc closes whatever is open
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { setTerminal(false); setPanel(false); setMatrix(false); setSnake(false); }
      if (e.key !== "`") return;
      setSnake(false);
      if (e.target.closest?.("input, textarea, select, [contenteditable]") && !e.target.closest(".term-window")) return;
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
      {panel && (
        <ControlPanel
          settings={{ ...prefs, sound: !muted }} onChange={change}
          sections={SECTIONS} visited={visited} onGo={go}
          here={SECTIONS.find((c) => c.to === pathname + hash)?.to || SECTIONS.find((c) => c.to === pathname || c.to.startsWith(`${pathname}#`))?.to}
          onClose={() => setPanel(false)} onTest={play} onReset={reset}
        />
      )}
      {terminal && <Terminal profile={profile} actions={actions} onClose={() => setTerminal(false)} />}
      {matrix && <MatrixRain onDone={stopMatrix} />}
      {prefs.crt && <div className="crt" />}
      {prefs.mono && <div className="tint" style={{ backdropFilter: "grayscale(1)" }} />}
      {prefs.warm > 0 && <div className="tint" style={{ background: "#ff8a00", mixBlendMode: "multiply", opacity: prefs.warm / 100 }} />}
      {prefs.crosshair && <Crosshair />}
      {prefs.ripple && <ClickRipple />}
      {prefs.dim > 0 && <div className="dim" style={{ opacity: prefs.dim / 100 }} />}
    </div>,
    document.body
  );
}
