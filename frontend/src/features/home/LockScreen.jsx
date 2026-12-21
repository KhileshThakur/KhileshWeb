import { useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Battery, Wifi, Lock, Cloud } from "lucide-react";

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

export const Clock = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="clock-container">
      <h1 className="clock-time">
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
      </h1>
      <p className="clock-date font-mono uppercase">
        {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
      <p className="clock-date font-mono uppercase">WORKSTATION</p>
    </div>
  );
};

const LockScreen = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, -1000]);
  const opacity = useTransform(scrollY, [0, 600], [1, 0]);
  const scale = useTransform(scrollY, [0, 600], [1, 0.9]);
  const blur = useTransform(scrollY, [0, 600], ["0px", "10px"]);

  return (
    <motion.div
      style={{ y, opacity, scale, filter: `blur(${blur})` }}
      className="lock-screen z-50"
    >
      <div className="lock-header font-mono uppercase">
        <div className="flex items-center gap-2"><Lock size={14} /> System Locked</div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1"><Cloud size={14} /> 72°F</div>
          <Wifi size={14} />
          <Battery size={14} />
        </div>
      </div>

      <div className="relative w-full flex justify-center">
        <Clock />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] opacity-[0.05] pointer-events-none"
          style={{ backgroundColor: '#1DCD9F', filter: 'blur(120px)', borderRadius: '9999px' }}
        />
      </div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="flex flex-col items-center gap-2 cursor-pointer"
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
      >
        <div className="swipe-line" />
        <p className="swipe-text font-mono uppercase animate-pulse">Click to Unlock</p>
      </motion.div>
    </motion.div>
  );
};

export default LockScreen;
