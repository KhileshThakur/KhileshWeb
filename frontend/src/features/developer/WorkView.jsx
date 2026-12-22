import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as LucideIcons from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import useResource from "../../hooks/useResource";
import { getDeveloperProjects } from "../../api/public-api";

export const WorkView = () => {
  const { data, fallback } = useResource("developer-projects", getDeveloperProjects);

  const projects = data || [];
  const [selectedProject, setActiveProject] = useState(null);
  const activeProject = selectedProject ?? projects[0]; // default to the first project

  if (fallback) return fallback;
  if (!activeProject) return <EmptyState title="No projects yet" message="Projects added in the admin dashboard will show up here." />;

  return (
    <motion.div
      className="work-layout"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Project Sidebar List */}
      <div className="project-list">
        {projects.map((project, index) => (
          <div
            key={project._id || index}
            className={`project-item ${activeProject._id === project._id ? "active" : ""}`}
            onClick={() => setActiveProject(project)}
          >
            <div>
              <div style={{ fontSize: "0.7rem", color: "#666", marginBottom: "0.25rem", fontFamily: "monospace" }}>
                PRJ_0{index + 1}
              </div>
              <div style={{ fontWeight: 600, color: activeProject._id === project._id ? "white" : "#aaa" }}>
                {project.title}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <LucideIcons.ChevronRight
                size={16}
                style={{
                  opacity: activeProject._id === project._id ? 1 : 0.3,
                  color: activeProject._id === project._id ? "var(--accent)" : "inherit",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Project Details Area */}
      <div className="project-detail-wrapper">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="project-detail"
          >
            <div className="detail-img">
              <img src={activeProject.image} alt={activeProject.title} />
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "20px 20px", pointerEvents: "none" }}></div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <h2 style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)", margin: 0, fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                  {activeProject.title}
                </h2>
                <span style={{ fontFamily: "monospace", color: "var(--accent)", border: "1px solid var(--accent)", padding: "4px 8px", fontSize: "0.8rem", borderRadius: "4px", whiteSpace: "nowrap" }}>
                  {activeProject.year}
                </span>
              </div>
              <p style={{ fontFamily: "monospace", fontSize: "0.8rem", color: "#666" }}>
                // Status: {activeProject.status}
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              {activeProject.tech?.map((t) => (
                <span key={t} className="tech-tag">{t}</span>
              ))}
            </div>

            <p style={{ color: "#ccc", lineHeight: 1.7, marginBottom: "3rem", maxWidth: "650px", fontSize: "1rem" }}>
              {activeProject.desc}
            </p>

            <div style={{ display: "flex", gap: "1rem", marginTop: "auto", flexWrap: "wrap" }}>
              {activeProject.liveLink && (
                <a href={activeProject.liveLink} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                  <button style={{ background: "var(--accent)", color: "#000", border: "none", borderRadius: "4px", padding: "0.8rem 1.6rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", transition: "transform 0.2s" }}
                    onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
                    onMouseOut={(e) => (e.currentTarget.style.transform = "translateY(0)")}
                  >
                    <LucideIcons.ExternalLink size={18} /> Live Demo
                  </button>
                </a>
              )}
              {activeProject.sourceLink && (
                <a href={activeProject.sourceLink} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                  <button style={{ background: "transparent", color: "var(--text-main)", border: "1px solid #333", borderRadius: "4px", padding: "0.8rem 1.6rem", display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", transition: "all 0.2s" }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = "var(--text-main)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = "#333"; e.currentTarget.style.transform = "translateY(0)"; }}
                  >
                    <LucideIcons.Github size={18} /> Source Code
                  </button>
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default WorkView;
