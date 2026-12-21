import useResource from "../../hooks/useResource";
import { DynamicIcon } from "./icons";
import { getDesignerTools } from "../../api/public-api";

export const ToolsView = () => {
  const { data: tools = [], fallback } = useResource("designer-tools", getDesignerTools);
  if (fallback) return fallback;

  return (
    <div className="tools-container">
      <div style={{ textAlign: "center", maxWidth: "600px" }}>
        <h2 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "1rem" }}>The Arsenal</h2>
        <p style={{ color: "#a390b0", lineHeight: 1.6 }}>
          Industry-standard software stack optimized for speed and precision.
        </p>
      </div>
      <div className="tools-shelf">
        {tools.map((tool, i) => (
          <div key={i} className="tool-icon-wrapper">
            <DynamicIcon name={tool.icon} size={32} className="tool-icon" />
            <div className="tool-tooltip" style={{ textAlign: "center" }}>{tool.name}<br /><small style={{ color: "white", fontWeight: "thin" }}>{tool.level}</small></div>
          </div>
        ))}
      </div>
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginTop: "3rem", width: "100%", maxWidth: "700px" }}>
        {[
          { label: "Projects", val: "50+" },
          { label: "Years Exp", val: "4" },
          { label: "Satisfaction", val: "100%" },
        ].map((stat, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.03)", padding: "0.75rem", borderRadius: "12px", border: "1px solid var(--border)", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--accent)" }}>{stat.val}</div>
            <div style={{ fontSize: "0.8rem", color: "#888", textTransform: "uppercase", marginTop: "0.5rem" }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToolsView;
