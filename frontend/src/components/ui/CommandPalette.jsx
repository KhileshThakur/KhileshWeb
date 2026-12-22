import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, CornerDownLeft, ArrowUpRight } from "lucide-react";
import { NAV_COMMANDS } from "../../config/navigation";

export const OPEN_PALETTE_EVENT = "open-command-palette";

/** Global quick-jump menu. Open with Ctrl/Cmd+K, or dispatch OPEN_PALETTE_EVENT. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();

  const openPalette = useCallback(() => { setQuery(""); setIndex(0); setOpen(true); }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NAV_COMMANDS.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(q));
  }, [query]);

  const run = (command) => {
    setOpen(false);
    if (command.href) window.open(command.href, command.href.startsWith("mailto") ? "_self" : "_blank");
    else navigate(command.to);
  };

  // Global shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open ? setOpen(false) : openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, openPalette);
    };
  }, [open, openPalette]);

  // Keys inside the palette
  const onInputKey = (e) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && results[index]) run(results[index]);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div
            className="palette"
            role="dialog"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="palette-input">
              <Search size={18} />
              <input
                autoFocus
                placeholder="Jump to a page, tab or link..."
                value={query}
                onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
                onKeyDown={onInputKey}
              />
              <kbd>Esc</kbd>
            </div>

            <ul className="palette-list">
              {results.length === 0 && <li className="palette-empty">No matches for “{query}”</li>}
              {results.map((c, i) => (
                <li
                  key={`${c.group}-${c.label}`}
                  className={`palette-item ${i === index ? "active" : ""}`}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => run(c)}
                >
                  <span className="palette-group">{c.group}</span>
                  <span className="palette-label">{c.label}</span>
                  {c.href ? <ArrowUpRight size={14} /> : i === index && <CornerDownLeft size={14} />}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
