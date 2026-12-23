import { MapPin, Compass, Code, Palette, PenTool, Zap } from "lucide-react";

const AREAS = {
  Pages: ["#e5e7eb", Compass],
  Developer: ["#1dcd9f", Code],
  Designer: ["#c084fc", Palette],
  Blogger: ["#f472b6", PenTool],
  Creator: ["#22d3ee", Zap],
};

/** Network view of the site: root node, one colour-coded branch per area. */
export default function SiteMap({ sections, visited, here, onGo }) {
  const groups = Object.keys(AREAS);
  const done = sections.filter((c) => visited.includes(c.to)).length;

  const current = sections.find((c) => c.to === here);

  return (
    <div className="hud-box net">
      <div className="hud-kv"><small>SITE MAP</small><small>{done}/{sections.length} explored</small></div>
      <p className="net-where"><MapPin size={14} /> You are here: khilesh.dev{current ? ` / ${current.group} / ${current.label}` : ""}</p>
      <div className="net-root">khilesh.dev</div>
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        {groups.map((g, i) => <path key={g} d={`M50 0 C50 12 ${10 + i * 20} 8 ${10 + i * 20} 20`} stroke={AREAS[g][0]} />)}
      </svg>
      <div className="net-cols">
        {groups.map((group) => {
          const [color, Icon] = AREAS[group];
          return (
            <div key={group} className="net-col" style={{ "--c": color }}>
              <h4><Icon size={18} />{group}</h4>
              {sections.filter((c) => c.group === group).map((c) => (
                <button key={c.to} onClick={() => onGo(c.to)}
                  className={`${visited.includes(c.to) ? "seen" : ""} ${c.to === here ? "here" : ""}`}>
                  <i />{c.label}{c.to === here && <em><MapPin size={11} /> you</em>}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
