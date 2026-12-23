import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
const toBase64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
const pretty = (s) => JSON.stringify(JSON.parse(s), null, 2);

const TOOLS = {
  "JSON format": pretty,
  "JSON minify": (s) => JSON.stringify(JSON.parse(s)),
  "Base64 encode": toBase64,
  "Base64 decode": fromB64,
  "URL encode": encodeURIComponent,
  "URL decode": decodeURIComponent,
  "JWT decode": (s) => s.split(".").slice(0, 2).map((p) => pretty(fromB64(p))).join("\n"),
  "SHA-256": async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join(""),
  "Timestamp": (s) => {
    if (!s.trim()) return `Now: ${Math.floor(Date.now() / 1000)}`;
    const n = Number(s);
    const d = new Date(Number.isNaN(n) ? s : n < 1e12 ? n * 1000 : n);
    return `${d.toISOString()}\n${d.toLocaleString()}\nUnix: ${Math.floor(d.getTime() / 1000)}`;
  },
  "HEX → RGB": (s) => {
    const hex = s.trim().replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(hex)) throw new Error("bad colour");
    return `rgb(${[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
  },
  "Count text": (s) => `${s.length} characters\n${s.trim() ? s.trim().split(/\s+/).length : 0} words\n${s ? s.split("\n").length : 0} lines`,
  "Slugify": (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  "camelCase": (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+(.)?/g, (_, c = "") => c.toUpperCase()),
  "snake_case": (s) => s.trim().replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[\s-]+/g, "_").toLowerCase(),
  "Sort lines": (s) => s.split("\n").sort((a, b) => a.localeCompare(b)).join("\n"),
  "Unique lines": (s) => [...new Set(s.split("\n"))].join("\n"),
  "HTML escape": (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
  "Binary": (s) => Array.from(new TextEncoder().encode(s), (b) => b.toString(2).padStart(8, "0")).join(" "),
  "Number base": (s) => {
    const n = BigInt(s.trim());
    return `dec ${n}\nhex ${n.toString(16)}\noct ${n.toString(8)}\nbin ${n.toString(2)}`;
  },
  "UUID": () => crypto.randomUUID(),
  "Password": () => Array.from(crypto.getRandomValues(new Uint32Array(16)), (n) => CHARS[n % CHARS.length]).join(""),
};

const GROUPS = {
  Format: ["JSON format", "JSON minify", "Sort lines", "Unique lines", "Count text"],
  Encode: ["Base64 encode", "Base64 decode", "URL encode", "URL decode", "HTML escape", "JWT decode", "SHA-256"],
  Convert: ["Timestamp", "HEX → RGB", "Number base", "Binary", "Slugify", "camelCase", "snake_case"],
  Generate: ["UUID", "Password"],
  Test: ["Regex tester"],
};

function RegexTester() {
  const [pattern, setPattern] = useState("\\d+");
  const [sample, setSample] = useState("Order 42 shipped on day 7");
  let parts = [sample], count = 0, error = false;
  try {
    if (pattern) {
      const found = [...sample.matchAll(new RegExp(pattern, "g"))].filter((m) => m[0]);
      let end = 0;
      parts = found.flatMap((m) => {
        const before = sample.slice(end, m.index);
        end = m.index + m[0].length;
        return [before, <mark key={m.index}>{m[0]}</mark>];
      });
      parts.push(sample.slice(end));
      count = found.length;
    }
  } catch { error = true; }

  return (
    <div className="regex">
      <p className="tool-status">{error ? "Invalid pattern" : `${count} match${count === 1 ? "" : "es"}`}</p>
      <input value={pattern} onChange={(e) => setPattern(e.target.value)} aria-label="Regular expression" spellCheck={false} />
      <div className="tool-io">
        <textarea value={sample} onChange={(e) => setSample(e.target.value)} aria-label="Text to test" spellCheck={false} />
        <output>{parts}</output>
      </div>
    </div>
  );
}

/** Developer utilities that run entirely in the browser. Pick a tool; the result follows what you type. */
export function Toolbox() {
  const [tool, setTool] = useState("JSON format");
  const [text, setText] = useState("");
  const [out, setOut] = useState("");
  const [round, setRound] = useState(0);
  const [copied, setCopied] = useState("");
  const generator = GROUPS.Generate.includes(tool);
  const regex = tool === "Regex tester";

  useEffect(() => {
    let stale = false;
    const empty = regex || (!generator && !text && tool !== "Timestamp");
    Promise.resolve()
      .then(() => (empty ? "" : TOOLS[tool](text)))
      .then((result) => !stale && setOut(result))
      .catch(() => !stale && setOut("That input isn't valid for this tool."));
    return () => { stale = true; };
  }, [tool, text, round, generator, regex]);

  const copy = () => navigator.clipboard.writeText(out).then(() => setCopied(out)).catch(() => {});

  return (
    <div className="toolbox">
      <div className="tool-list">
        {Object.entries(GROUPS).map(([group, names]) => (
          <div key={group}>
            <h3>{group}</h3>
            {names.map((name) => <button key={name} aria-pressed={tool === name} onClick={() => setTool(name)}>{name}</button>)}
          </div>
        ))}
      </div>
      <div className="tool-bench">
        <h3>{tool}</h3>
        {regex ? <RegexTester /> : (
          <>
            {generator
              ? <button className="tool-action" onClick={() => setRound(round + 1)}>Generate another</button>
              : <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste input here. Nothing leaves your browser." aria-label="Tool input" spellCheck={false} />}
            <output>{out || "Result appears here"}</output>
            <button className="tool-action" disabled={!out} onClick={copy}>{copied === out && out ? "Copied" : "Copy result"}</button>
          </>
        )}
      </div>
    </div>
  );
}
