import { useEffect, useState } from "react";
import { Laptop, BookUser, Cable, LockKeyhole, Server, Download, Sparkles, RotateCcw } from "lucide-react";

const ms = (from, to) => Math.max(0, Math.round(to - from));
const time = (value) => (value < 1 ? "instant" : `${value} ms`);

/** Real timings of the request that loaded this page. */
function measure() {
  const n = performance.getEntriesByType("navigation")[0];
  if (!n) return null;
  const secure = n.secureConnectionStart;
  return [
    ["You", Laptop, null, "You opened this address."],
    ["DNS", BookUser, ms(n.domainLookupStart, n.domainLookupEnd), "Your browser looked up where this site lives."],
    ["Connect", Cable, ms(n.connectStart, secure || n.connectEnd), "It opened a line to that machine."],
    ["Encrypt", LockKeyhole, secure ? ms(secure, n.connectEnd) : 0, secure ? "Both sides agreed on keys, so nobody can read along." : "This connection isn't encrypted."],
    ["Server", Server, ms(n.requestStart, n.responseStart), "The server received your request and started answering."],
    ["Download", Download, ms(n.responseStart, n.responseEnd), `The page travelled back to you${n.transferSize ? ` (${(n.transferSize / 1024).toFixed(1)} KB)` : ""}.`],
    ["Render", Sparkles, ms(n.responseEnd, n.domContentLoadedEventEnd || performance.now()), "Your browser built what you're looking at."],
  ];
}

/** Replays the visitor's trip to this page, one hop at a time. */
export default function Trace() {
  const [hops, setHops] = useState(null);
  const [step, setStep] = useState(-1);
  const [picked, setPicked] = useState(null);
  const [run, setRun] = useState(0);
  const last = hops ? hops.length - 1 : 0;

  useEffect(() => {
    const id = setTimeout(() => { setHops(measure()); setStep(0); }, 1200);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hops || step >= hops.length - 1) return;
    const id = setTimeout(() => setStep((s) => s + 1), 900);
    return () => clearTimeout(id);
  }, [hops, step, run]);

  if (!hops) return <div className="trace" />;

  const shown = picked ?? step;
  const total = hops.reduce((sum, h) => sum + (h[2] || 0), 0);
  const replay = () => { setPicked(null); setStep(0); setRun((r) => r + 1); };

  return (
    <div className="trace font-mono">
      <p className="trace-title">How you got here</p>
      <ol>
        {hops.map(([label, Icon, value], i) => (
          <li key={label} className={`${i <= step ? "on" : ""} ${i === shown ? "now" : ""}`}>
            <button onClick={() => setPicked(i)} disabled={i > step}>
              <span><Icon size={20} /></span>
              <b>{label}</b>
              <small>{i <= step && value !== null ? time(value) : "\u00a0"}</small>
            </button>
          </li>
        ))}
      </ol>
      <p className="trace-say" aria-live="polite">{hops[shown][3]}</p>
      <p className="trace-total" style={{ visibility: step === last ? "visible" : "hidden" }}>
        Whole trip: {time(total)}
        <button onClick={replay} aria-label="Replay" title="Replay"><RotateCcw size={14} /></button>
      </p>
    </div>
  );
}
