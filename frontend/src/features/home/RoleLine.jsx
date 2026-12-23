import { useEffect, useState } from "react";
import { ROLES } from "./roles";

const GLYPHS = "01<>/\\{}[]#$%&*+=?";

/** The role as a terminal command whose answer decrypts itself on screen. */
export default function RoleLine({ role }) {
  const { name, color } = ROLES[role];
  const command = `git checkout ${name}`;
  const [step, setStep] = useState({ name, n: 0 });
  const n = step.name === name ? step.n : 0;

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = calm ? 100 : 0;
    const id = setInterval(() => {
      i += 1;
      setStep({ name, n: i });
      if (i > 30) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [name]);

  const word = [...name].map((ch, i) => (i < n - 8 ? ch : GLYPHS[(i * 7 + n * 3) % GLYPHS.length])).join("");

  return (
    <div className="role font-mono" style={{ "--c": color }}>
      <span className="sr-name">{ROLES.map((r) => r.name).join(", ")}</span>
      <div aria-hidden="true">
        <p className="role-cmd"><b>khilesh@dev</b>:~$ {command.slice(0, n * 2)}<i /></p>
        <p className="role-word">{word}</p>
      </div>
    </div>
  );
}
