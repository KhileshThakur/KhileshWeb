import { useState, useEffect, useCallback } from "react";
import { ChevronDown } from "lucide-react";
import useProfile from "../../hooks/useProfile";
import NameField from "./NameField";
import MergeGraph from "./MergeGraph";
import RoleLine from "./RoleLine";
import Dock from "./Dock";

export const DecryptText = ({ text, className }) => {
  const [displayText, setDisplayText] = useState(text);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";

  const scramble = () => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(
        text.split("").map((letter, index) => {
          if (index < iteration) return text[index];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join("")
      );
      if (iteration >= text.length) clearInterval(interval);
      iteration += 1 / 3;
    }, 30);
  };

  return (
    <span onMouseEnter={scramble} className={`cursor-default ${className}`}>
      {displayText}
    </span>
  );
};

const unlock = () => document.querySelector(".dashboard-container")?.scrollIntoView({ behavior: "smooth" });

const FX = ["life", "gravity", "vortex"];

const LockScreen = () => {
  const [role, setRole] = useState(0);
  const [paused, setPaused] = useState(false);
  const profile = useProfile().data?.data;
  const header = profile?.header;
  const name = (header?.name || "Khilesh Thakur").replace(/\.$/, "");
  const [message, setMessage] = useState({ text: "", ms: 0 });
  const say = useCallback((text, ms = 2500) => setMessage({ text, ms }), []);

  useEffect(() => {
    if (!message.text) return;
    const id = setTimeout(() => setMessage({ text: "", ms: 0 }), message.ms);
    return () => clearTimeout(id);
  }, [message]);

  useEffect(() => {
    let typed = "", last = 0;
    const onKey = (e) => {
      if (window.scrollY > 50 || e.target !== document.body || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Enter") {
        const command = typed.trim().toLowerCase();
        typed = "";
        if (!FX.includes(command)) return unlock();
        say("");
        return window.dispatchEvent(new CustomEvent("name-fx", { detail: command }));
      }
      if (!/^[a-z0-9 !?]$/i.test(e.key)) return;
      if (e.timeStamp - last > 2000) typed = "";
      if (e.key === " " && !typed) return;
      e.preventDefault();
      last = e.timeStamp;
      typed = (typed + e.key).slice(-14);
      say(typed.toUpperCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [say]);

  return (
    <div className="lock-screen boot">
      <div className="boot-frame">
        <h1 className="sr-name">{name}</h1>
        <NameField word={message.text.trim() || name.toUpperCase()} color="#1dcd9f" />
        <RoleLine role={role} />
        <MergeGraph onRole={setRole} />
        <Dock paused={paused} onPause={setPaused} />
        <button className="boot-down" onClick={unlock} aria-label="Enter workstation" title="Enter workstation"><ChevronDown size={22} /></button>
      </div>
    </div>
  );
};

export default LockScreen;
