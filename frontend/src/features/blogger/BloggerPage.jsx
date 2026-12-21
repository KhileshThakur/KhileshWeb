import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { FileText, Map, Code } from "lucide-react";
import PortfolioShell, { StatusDots } from "../../components/portfolio/PortfolioShell";
import FeedView from "./FeedView";
import RoadmapsView from "./RoadmapsView";
import SnippetsView from "./SnippetsView";
import ReaderModal from "./ReaderModal";
import RoadmapModal from "./RoadmapModal";
import "./blogger.css";

export default function BloggerPage() {
  const [article, setArticle] = useState(null);
  const [roadmap, setRoadmap] = useState(null);

  const tabs = [
    { id: "feed", label: "Articles", sub: "Docs & Guides", icon: FileText, render: () => <FeedView onSelect={setArticle} /> },
    { id: "roadmaps", label: "Roadmaps", sub: "Learning Paths", icon: Map, render: () => <RoadmapsView onSelect={setRoadmap} /> },
    { id: "snippets", label: "Snippets", sub: "Code Atoms", icon: Code, render: () => <SnippetsView /> },
  ];

  // Close any open reader when switching tabs
  const closeModals = () => { setArticle(null); setRoadmap(null); };

  return (
    <PortfolioShell
      theme="blogger"
      crumbs={["Terminal", "Blogger"]}
      sidebarTitle="Knowledge Base"
      tabs={tabs}
      footer={{ left: "DOCS: 124", right: "READ: 48%", fill: [48] }}
      topRight={<StatusDots colors={["var(--accent)", "#333"]} />}
      onTabChange={closeModals}
    >
      <AnimatePresence>
        {article && <ReaderModal article={article} onClose={() => setArticle(null)} />}
        {roadmap && <RoadmapModal map={roadmap} onClose={() => setRoadmap(null)} />}
      </AnimatePresence>
    </PortfolioShell>
  );
}
