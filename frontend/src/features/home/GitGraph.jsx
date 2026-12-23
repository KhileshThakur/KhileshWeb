import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NAV_COMMANDS } from "../../config/navigation";

const BRANCHES = [["Developer", "#1dcd9f"], ["Designer", "#c084fc"], ["Blogger", "#f472b6"], ["Creator", "#22d3ee"]];
const LOG_EVENT = "site-log";
const log = (text) => window.dispatchEvent(new CustomEvent(LOG_EVENT, { detail: text }));

/** The four crafts as git branches; every commit opens a page. */
export function GitGraph() {
  const navigate = useNavigate();
  return (
    <nav className="git" aria-label="Sections">
      <p className="git-cmd">$ git log --graph --all</p>
      {BRANCHES.map(([group, color]) => (
        <div key={group} className="git-branch" style={{ "--c": color }}>
          <button className="git-name" onClick={() => navigate(`/${group.toLowerCase()}`)}>{group.toLowerCase()}</button>
          <div className="git-line">
            {NAV_COMMANDS.filter((c) => c.group === group).map((c) => (
              <button key={c.to} onClick={() => navigate(c.to)} onMouseEnter={() => log(`checkout ${group.toLowerCase()}/${c.label.toLowerCase()}`)}>
                <i />{c.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

const stamp = () => new Date().toLocaleTimeString("en-GB");

/** Real events from this visit, newest last. */
export function LiveLog() {
  const [lines, setLines] = useState(() => [
    `${stamp()} session started`,
    `${stamp()} viewport ${window.innerWidth}x${window.innerHeight}`,
  ]);

  useEffect(() => {
    const add = (text) => setLines((l) => [...l.slice(-6), `${stamp()} ${text}`]);
    const onLog = (e) => add(e.detail);
    const onClick = (e) => add(`click x=${e.clientX} y=${e.clientY}`);
    const onNet = () => add(navigator.onLine ? "network online" : "network offline");
    const events = [[LOG_EVENT, onLog], ["click", onClick], ["online", onNet], ["offline", onNet]];
    events.forEach(([n, f]) => window.addEventListener(n, f));
    return () => events.forEach(([n, f]) => window.removeEventListener(n, f));
  }, []);

  return (
    <div className="live-log">
      <p className="git-cmd">$ tail -f visit.log</p>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
}
