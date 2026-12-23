import { SquareTerminal, SlidersHorizontal } from "lucide-react";
import "./system-tools.css";

export const OPEN_PANEL_EVENT = "open-control-center";
export const OPEN_TERMINAL_EVENT = "open-terminal";

const fire = (name) => window.dispatchEvent(new Event(name));

/** Icon buttons for the terminal and control center. Drop into any page header. */
export default function ToolButtons({ compact = false }) {
  return (
    <div className={`header-tools ${compact ? "compact" : ""}`}>
      <button onClick={() => fire(OPEN_TERMINAL_EVENT)} title="Terminal (`)" aria-label="Terminal"><SquareTerminal size={18} /></button>
      <button onClick={() => fire(OPEN_PANEL_EVENT)} title="Control center" aria-label="Control center"><SlidersHorizontal size={18} /></button>
    </div>
  );
}
