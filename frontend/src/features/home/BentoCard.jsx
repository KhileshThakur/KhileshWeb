import { motion, useSpring, useMotionValue } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { DecryptText } from "./LockScreen";

export const BentoCard = ({ children, className = "", color = "#1DCD9F", onClick, delay = 0, onSelect }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    // Cursor position for the spotlight
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
    x.set(yPct * 5);
    y.set(xPct * -5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      viewport={{ once: true }}
      style={{
        rotateX: useSpring(x, { stiffness: 200, damping: 20 }),
        rotateY: useSpring(y, { stiffness: 200, damping: 20 }),
        transformStyle: 'preserve-3d'
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => {
        onSelect?.();
        onClick?.(e);
      }}
      className={`bento-card group ${className}`}
    >
      <div
        className="grid-bg-reveal"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${color}15 1px, transparent 1px),
            linear-gradient(to bottom, ${color}15 1px, transparent 1px)
          `
        }}
      >
        <div className="grid-bg-mask"></div>
      </div>

      <div className="border-glow" style={{ color }} />
      <div className="spotlight" style={{ "--c": color }} />
      <div className="hud-corners" style={{ color }} />

      <div className="corner-plus">
        <Plus size={10} style={{ color }} />
      </div>

      <div className="relative z-10 h-full w-full">
        {children}
      </div>
    </motion.div>
  );
};

export const MenuItem = ({ title, icon: Icon, sub, color, children }) => (
  <div className="menu-item">
    <div className="flex justify-between items-start">
      <div className="icon-box" style={{ color }}>
        <div className="icon-bg-fill" style={{ backgroundColor: color }}></div>
        <Icon size={24} strokeWidth={2} className="relative z-10" />
      </div>
      <ArrowUpRight className="arrow-icon" size={18} />
    </div>

    {children && (
      <div style={{ marginTop: '1rem', marginBottom: '0.5rem', opacity: 0.5, transition: 'opacity 0.3s' }} className="group-hover:opacity-100">
        {children}
      </div>
    )}

    <div style={{ marginTop: 'auto' }}>
      <h3 className="menu-title uppercase tracking-tighter" style={{ color: 'white' }}>
        <DecryptText text={title} />
      </h3>
      <div className="menu-sub">
        <div className="progress-bar" style={{ color }}></div>
        <p className="sub-text font-mono uppercase tracking-wider">{sub}</p>
      </div>
    </div>
  </div>
);
