import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Code2, Palette, Terminal, Zap, Github, Linkedin, Mail, LayoutDashboard, Share2, MapPin, Play } from "lucide-react";

import useProfile from "../../hooks/useProfile";
import useSound from "../../hooks/useSound";
import ProfileImg from "../../assets/Profile.png";
import { BentoCard, MenuItem } from "./BentoCard";

const GREEN = "#1DCD9F";
const GOLD = "#dcb313";
const YELLOW = "#FACC15";

/* ---------- Decorative previews shown inside the section cards ---------- */

const Dot = ({ color, size = 12 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", backgroundColor: color }} />
);

const CodeBars = () => (
  <div className="flex flex-col gap-1 w-full" style={{ opacity: 0.3 }}>
    {[["60%", 0], ["30%", "0.5rem"], ["45%", 0]].map(([width, marginLeft]) => (
      <div key={width} style={{ height: 4, width, marginLeft, backgroundColor: GREEN, borderRadius: 9999 }} />
    ))}
  </div>
);

const Palette4 = () => (
  <div className="flex gap-2">
    {["#C084FC", "white", "#f472b6", "#60a5fa"].map((c) => <Dot key={c} color={c} />)}
  </div>
);

const Terminal3 = () => (
  <div className="font-mono" style={{ fontSize: 8, color: "#F472B6", opacity: 0.5, lineHeight: 1.2 }}>
    {'>'} git commit -m "update"<br />{'>'} npm run build<br />{'>'} deploy success
  </div>
);

const PlayButton = () => (
  <div className="flex items-center gap-2">
    <div style={{ width: "1.5rem", height: "1.5rem", borderRadius: "50%", border: "1px solid #22d3ee", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Play size={8} fill="currentColor" style={{ color: "#22d3ee" }} />
    </div>
    <div style={{ height: 1, width: "2rem", backgroundColor: "#22d3ee", opacity: 0.3 }} />
  </div>
);

/* ---------- Card definitions (data, not markup) ---------- */

const SECTION_CARDS = [
  { to: "/developer", title: "Developer", icon: Code2, sub: "Work • Skills • Services", color: GREEN, delay: 0.2, Preview: CodeBars },
  { to: "/designer", title: "Designer", icon: Palette, sub: "Gallery • Tools • Studio", color: "#C084FC", delay: 0.3, Preview: Palette4 },
  { to: "/blogger", title: "Blogger", icon: Terminal, sub: "Articles • Roadmaps • Snippets", color: "#F472B6", delay: 0.4, Preview: Terminal3 },
  { to: "/creator", title: "Creator", icon: Zap, sub: "Sketches • Writtings • Vision", color: "#22d3ee", delay: 0.5, Preview: PlayButton },
];

const LINK_CARDS = [
  { icon: Mail, color: "#ff7e29ff", iconBg: "#1a1a1aff", iconColor: "#b04701ff", label: "Mail to ping", value: "@gmail.com", delay: 0.6,
    open: () => (window.location.href = "mailto:omthakur6640@gmail.com") },
  { icon: Linkedin, color: "#0077b5", iconBg: "rgba(0, 119, 181, 0.1)", iconColor: "#0077b5", label: "Professional", value: "/in/khilesh-thakur", delay: 0.7,
    open: () => window.open("https://www.linkedin.com/in/khilesh-thakur-a09865228", "_blank") },
  { icon: Github, color: "#ffffff", iconBg: "rgba(255, 255, 255, 0.1)", iconColor: "white", label: "Source Code", value: "/KhileshThakur", delay: 0.8,
    open: () => window.open("https://github.com/KhileshThakur", "_blank") },
];

/* ---------- Cards ---------- */

const Header = ({ header }) => (
  <div className="main-header">
    <div>
      <div className="status-badge">
        <span className="ping-dot">
          <span className="absolute animate-ping" style={{ height: "100%", width: "100%", borderRadius: 9999, backgroundColor: GREEN, opacity: 0.75 }} />
          <span className="relative" style={{ height: "0.5rem", width: "0.5rem", borderRadius: 9999, backgroundColor: GREEN }} />
        </span>
        <span className="font-mono uppercase tracking-widest text-xs" style={{ color: GREEN }}>System Online</span>
      </div>
      <h2 className="main-title uppercase tracking-tighter text-white">Work<span>Station</span></h2>
    </div>
    <div className="header-meta">
      <div className="location-tag">
        <MapPin size={12} color={GREEN} />
        <span className="font-mono uppercase">37.7749° N, 122.4194° W</span>
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-right" style={{ color: "var(--text-gray)" }}>
        {header.name || "Khilesh T."} // V 4.5 <br />
        {header.role || "Architecture & Design"}
      </p>
    </div>
  </div>
);

const ProfileCard = ({ profile, onOpen, onSelect }) => {
  const header = profile?.header || {};
  const intro = profile?.sections?.manifesto?.paragraphs?.[0];
  const resumeHref = profile?.resume?.href;

  const openResume = (e) => {
    e.stopPropagation();
    if (resumeHref && resumeHref !== "#") window.open(resumeHref, "_blank");
  };

  return (
    <BentoCard onClick={onOpen} onSelect={onSelect} color={GOLD} delay={0.1} className="col-span-2 row-span-3 flex flex-col p-0 cursor-pointer">
      <div className="profile-img-container">
        <img src={header.avatar || ProfileImg} alt="Profile" className="profile-img" />
        <div className="profile-overlay" />
        <div className="status-pill">
          <div className="animate-pulse" style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: GREEN }} />
          <span className="uppercase font-bold tracking-wider text-white" style={{ fontSize: 10 }}>Available for Hire</span>
        </div>
      </div>

      <div className="profile-content">
        <div className="absolute top-0 right-0 pointer-events-none" style={{ width: "8rem", height: "8rem", backgroundColor: GREEN, opacity: 0.03, filter: "blur(40px)", borderRadius: "50%" }} />
        <div>
          <h3 className="relative z-10 profile-title">{header.name || "Khilesh Thakur."}</h3>
          <p className="font-mono uppercase tracking-widest" style={{ color: GOLD, fontSize: "0.75rem", marginBottom: "1rem" }}>
            {header.role || "Full Stack Architect"}
          </p>
          <p className="relative z-10" style={{ color: "var(--text-gray)", fontSize: "0.875rem", lineHeight: 1.6, maxWidth: "28rem" }}>
            {intro || <>A single workflow across multiple crafts :<br />structure in code, style in design, voice in writing, and curiosity in creation.</>}
          </p>
        </div>
        <div className="profile-actions">
          <div className="flex gap-4">
            <button className="action-btn uppercase" onClick={openResume}><Share2 size={14} /> Resume</button>
          </div>
        </div>
      </div>
    </BentoCard>
  );
};

const LinkCard = ({ icon: Icon, color, iconBg, iconColor, label, value, delay, open, onSelect }) => (
  <BentoCard onClick={open} onSelect={onSelect} color={color} delay={delay} className="col-span-1 row-span-1 group">
    <div className="menu-item">
      <div className="flex justify-between items-start">
        <div style={{ padding: "0.75rem", backgroundColor: iconBg, borderRadius: "0.5rem", color: iconColor }}><Icon size={24} /></div>
        <ArrowUpRight className="arrow-icon" size={18} />
      </div>
      <div style={{ marginTop: "auto" }}>
        <p className="font-mono uppercase tracking-wider" style={{ color: "var(--text-gray)", fontSize: "0.625rem", marginBottom: "0.25rem" }}>{label}</p>
        <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "white" }}>{value}</h4>
      </div>
    </div>
  </BentoCard>
);

const AdminCard = ({ onOpen, onSelect }) => (
  <BentoCard
    color={YELLOW}
    delay={0.9}
    onClick={onOpen}
    onSelect={onSelect}
    className="col-span-1 row-span-1 p-6 flex flex-col justify-between overflow-hidden cursor-pointer hover:bg-white/5 transition-colors group"
  >
    <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", zIndex: 10 }}>
      <div className="flex justify-between items-start z-10">
        <div className="flex items-center gap-2">
          <LayoutDashboard size={20} color={YELLOW} />
          <span className="text-xs font-bold tracking-wider" style={{ color: YELLOW }}>adminOS</span>
        </div>
        <div className="flex gap-1">
          {[0, "0.1s"].map((animationDelay) => (
            <div key={animationDelay} className="animate-pulse" style={{ width: 4, height: 4, backgroundColor: YELLOW, borderRadius: "50%", animationDelay }} />
          ))}
        </div>
      </div>
      <div className="mt-auto flex justify-between items-end">
        <div>
          <h4 style={{ fontSize: "1.875rem", fontWeight: 700, letterSpacing: "-0.05em", margin: 0, color: "#fff" }}>Admin</h4>
          <p className="font-mono uppercase" style={{ fontSize: "0.625rem", color: "var(--text-gray)", marginTop: "0.25rem" }}>Restricted Access</p>
        </div>
        <span className="font-mono group-hover:text-[#FACC15] transition-colors" style={{ fontSize: "0.625rem", color: "var(--text-gray)" }}>CONSOLE &gt;_</span>
      </div>
    </div>

    <div className="absolute bottom-0 left-0 right-0 pointer-events-none flex items-end justify-between gap-1" style={{ height: "6rem", opacity: 0.2, padding: "0 1.5rem 1.5rem" }}>
      {[40, 60, 45, 80, 55, 90, 70, 85, 60, 95].map((h, i) => (
        <motion.div
          key={i}
          initial={{ height: "20%" }}
          animate={{ height: [`${h}%`, `${h - 20}%`, `${h}%`] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
          style={{ width: "100%", backgroundColor: YELLOW, borderTopLeftRadius: 2, borderTopRightRadius: 2 }}
        />
      ))}
    </div>
  </BentoCard>
);

const Footer = ({ name }) => (
  <footer className="footer font-mono uppercase">
    <div className="flex items-center gap-2">
      <div className="animate-pulse" style={{ width: 6, height: 6, backgroundColor: "#22c55e", borderRadius: "50%" }} />
      <p>Secure Connection // Encrypted</p>
    </div>
    <p style={{ marginTop: "0.5rem" }}>© {new Date().getFullYear()} {name || "Khilesh T."}</p>
  </footer>
);

/* ---------- Dashboard ---------- */

export default function Dashboard() {
  const navigate = useNavigate();
  const { play: playClick } = useSound("/tech-click.mp3", 0.3);
  const { data } = useProfile();
  const profile = data?.data;

  return (
    <div className="dashboard-container">
      <Header header={profile?.header || {}} />

      <div className="bento-grid">
        <ProfileCard profile={profile} onOpen={() => navigate("/profile")} onSelect={playClick} />

        {SECTION_CARDS.map(({ to, title, icon, sub, color, delay, Preview }) => (
          <BentoCard key={to} onClick={() => navigate(to)} onSelect={playClick} color={color} delay={delay} className="col-span-2 row-span-1">
            <MenuItem title={title} icon={icon} sub={sub} color={color}><Preview /></MenuItem>
          </BentoCard>
        ))}

        {LINK_CARDS.map((card) => <LinkCard key={card.label} {...card} onSelect={playClick} />)}

        <AdminCard onOpen={() => navigate("/admin")} onSelect={playClick} />
      </div>

      <Footer name={profile?.header?.name} />
    </div>
  );
}
