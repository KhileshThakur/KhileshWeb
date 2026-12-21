import { PenTool, BookOpen, Eye } from "lucide-react";
import PortfolioShell, { StatusDots } from "../../components/portfolio/PortfolioShell";
import SketchesView from "./SketchesView";
import LibraryView from "./LibraryView";
import VisionView from "./VisionView";
import "./creator.css";

const TABS = [
  { id: "artworks", label: "Sketches", sub: "Hand-Drawn Gallery", icon: PenTool, render: () => <SketchesView /> },
  { id: "library", label: "Writings", sub: "Books & Stories", icon: BookOpen, render: () => <LibraryView /> },
  { id: "vision", label: "Vision", sub: "Creative Journal", icon: Eye, render: () => <VisionView /> },
];

export default function CreatorPage() {
  return (
    <PortfolioShell
      theme="creator"
      crumbs={["Studio", "Creator"]}
      sidebarTitle="The Studio"
      tabs={TABS}
      footer={{ left: "INK: 85%", right: "PAGES: 320", fill: [75] }}
      topRight={<StatusDots colors={["var(--accent)", "#333"]} />}
    />
  );
}
