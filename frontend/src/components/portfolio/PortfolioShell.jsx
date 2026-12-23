import { Fragment, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search } from "lucide-react";
import { OPEN_PALETTE_EVENT } from "../ui/CommandPalette";
import ToolButtons from "../system/ToolButtons";

import "../../styles/themes.css";
import "../../styles/shell.css";

const isMac = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform);

/** Small colored dots for the top-right corner of the top bar. */
export const StatusDots = ({ colors }) => (
  <div className="status-dots">
    {colors.map((color) => <span key={color} className="dot" style={{ background: color }} />)}
  </div>
);

/**
 * Shared layout for the Developer / Designer / Creator / Blogger pages.
 *
 * Props
 *   theme         "developer" | "designer" | "creator" | "blogger"  (see styles/themes.css)
 *   crumbs        ["System", "Developer"]   -> breadcrumb, active tab id is appended
 *   sidebarTitle  heading above the nav buttons
 *   tabs          [{ id, label, sub, icon, mobileIcon?, render }]
 *   footer        { left, right, fill: [12, 40, 25] }   animated "system stats" bar
 *   topRight      optional node shown at the right of the top bar
 *   onTabChange   optional callback(tabId)
 *   children      rendered inside the main panel (use for modals)
 */
export default function PortfolioShell({
  theme, crumbs, sidebarTitle, tabs, footer, topRight, onTabChange, children,
}) {
  // The active tab lives in the URL hash (/developer#skills) so tabs are linkable.
  const { hash } = useLocation();
  const navigate = useNavigate();
  const active = tabs.find((t) => t.id === hash.slice(1)) ?? tabs[0];

  const select = (id) => {
    navigate({ hash: id }, { replace: true });
    onTabChange?.(id);
  };

  // Number keys 1-9 jump to a tab (ignored while typing)
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      const tab = tabs[Number(e.key) - 1];
      if (tab) select(tab.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pageName = crumbs[crumbs.length - 1];
  useEffect(() => {
    document.title = `${pageName} · ${active.label} | Khilesh T.`;
  }, [pageName, active.label]);

  return (
    <div className={`portfolio theme-${theme}`}>
      <div className="overlay" />

      <div className="content-wrapper">
        <main className="main-display">
          {children}

          <header className="top-bar">
            <Link className="back-btn" to="/" title="Back to Home"><ArrowLeft size={20} /></Link>
            <div className="breadcrumbs">
              {crumbs.map((crumb) => <Fragment key={crumb}>{crumb} <span>/</span> </Fragment>)}
              {active.id}
            </div>
            <div className="top-bar-extra">
              <button className="palette-btn" onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))} aria-label="Open command palette">
                <Search size={14} /> <span>Search</span> <kbd>{isMac ? "⌘K" : "Ctrl K"}</kbd>
              </button>
              <ToolButtons compact />
              {topRight}
            </div>
          </header>

          <div className="viewport">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                className="view-motion"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {active.render()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <aside className="sidebar">
          <h3 className="sidebar-title">{sidebarTitle}</h3>

          {tabs.map(({ id, label, sub, icon: Icon, mobileIcon: MobileIcon = Icon }, i) => (
            <div
              key={id}
              role="button"
              tabIndex={0}
              className={`nav-btn ${id === active.id ? "active" : ""}`}
              onClick={() => select(id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && select(id)}
            >
              <kbd className="nav-key">{i + 1}</kbd>
              <Icon size={40} className="nav-icon-bg" />
              <MobileIcon size={24} className="nav-icon-mobile" />
              <span className="nav-label">{label}</span>
              <span className="nav-sub">{sub}</span>
            </div>
          ))}

          {footer && (
            <div className="sidebar-footer">
              <div className="stat-row"><span>{footer.left}</span><span>{footer.right}</span></div>
              <div className="stat-bar">
                <motion.div
                  className="stat-fill"
                  animate={{ width: footer.fill.map((n) => `${n}%`) }}
                  transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
