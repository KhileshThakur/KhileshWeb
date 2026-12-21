import { Image, PenTool, Wand2, Palette } from "lucide-react";
import PortfolioShell from "../../components/portfolio/PortfolioShell";
import GalleryView from "./GalleryView";
import ToolsView from "./ToolsView";
import StudioView from "./StudioView";
import "./designer.css";

const TABS = [
  { id: "work", label: "Gallery", sub: "Visual Portfolio", icon: Image, render: () => <GalleryView /> },
  { id: "tools", label: "Tools", sub: "Software Stack", icon: PenTool, render: () => <ToolsView /> },
  { id: "studio", label: "Studio", sub: "Services & Offerings", icon: Wand2, render: () => <StudioView /> },
];

export default function DesignerPage() {
  return (
    <PortfolioShell
      theme="designer"
      crumbs={["Studio", "Designer"]}
      sidebarTitle="Creative Mode"
      tabs={TABS}
      footer={{ left: "ART: 24GB", right: "GPU: 48%", fill: [30, 60, 45] }}
      topRight={<Palette size={20} color="var(--accent)" />}
    />
  );
}
