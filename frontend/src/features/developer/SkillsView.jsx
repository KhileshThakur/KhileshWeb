import { useState } from "react";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import { Icon } from "@iconify/react";
import useResource from "../../hooks/useResource";
import { getDeveloperSkills } from "../../api/public-api";

export const SkillIcon = ({ name, size = 24 }) => {
  if (!name) return <LucideIcons.Code2 size={size} />;
  return (
    <Icon 
      icon={name} 
      width={size} 
      height={size} 
      onError={(e) => { e.target.style.display = 'none'; }}
    />
  );
};

export const SkillModule = ({ name, iconName, level, xp }) => (
  <motion.div
    className="skill-module"
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    whileHover={{ scale: 1.02 }}
    transition={{ duration: 0.2 }}
  >
    <div className="module-header">
      <div className="module-icon">
        <SkillIcon name={iconName} size={28} />
      </div>
      <div className="module-title">{name}</div>
      <div className="xp-badge">{xp}</div>
    </div>
    <div>
      <div className="proficiency-bar">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`segment ${i <= level ? "filled" : ""}`} />
        ))}
      </div>
    </div>
  </motion.div>
);

export const SkillsView = () => {
  const [activeCat, setActiveCat] = useState("LANGUAGES");
  const { data, fallback } = useResource("developer-skills", getDeveloperSkills);
  if (fallback) return fallback;

  const grouped = data.reduce((acc, skill) => {
    const cat = skill.category || "OTHER";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const categories = Object.keys(grouped);
  const fallbackCat = categories[0] || "LANGUAGES";
  const active = categories.includes(activeCat) ? activeCat : fallbackCat;
  const current = grouped[active] || [];

  return (
    <div className="skills-wrapper">
      <div className="skill-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`skill-tab-btn ${active === cat ? "active" : ""}`}
            onClick={() => setActiveCat(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      <motion.div
        key={active}
        className="arsenal-grid"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        {current.map((skill) => (
          <SkillModule
            key={skill._id || skill.id}
            name={skill.name}
            iconName={skill.icon} 
            level={skill.level}
            xp={skill.xp}
          />
        ))}
      </motion.div>
    </div>
  );
};

export default SkillsView;
