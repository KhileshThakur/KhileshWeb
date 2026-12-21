import { Cpu, Monitor, Terminal, Zap, Server, Network } from "lucide-react";
import PortfolioShell, { StatusDots } from "../../components/portfolio/PortfolioShell";
import WorkView from "./WorkView";
import SkillsView from "./SkillsView";
import ServicesView from "./ServicesView";
import "./developer.css";

const TABS = [
  { id: "work", label: "Work", sub: "Projects & Code", icon: Cpu, mobileIcon: Monitor, render: () => <WorkView /> },
  { id: "skills", label: "Skills", sub: "Stack & Tools", icon: Terminal, mobileIcon: Zap, render: () => <SkillsView /> },
  { id: "services", label: "Services", sub: "Offerings", icon: Server, mobileIcon: Network, render: () => <ServicesView /> },
];

export default function DeveloperPage() {
  return (
    <PortfolioShell
      theme="developer"
      crumbs={["System", "Developer"]}
      sidebarTitle="Interface"
      tabs={TABS}
      footer={{ left: "MEM: 64GB", right: "CPU: 12%", fill: [12, 40, 25] }}
      topRight={<StatusDots colors={["#ff5f56", "#ffbd2e", "#27c93f"]} />}
    />
  );
}
