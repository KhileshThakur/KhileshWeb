import LockScreen from "./LockScreen";
import Dashboard from "./Dashboard";
import "./home.css";

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <div className="bg-grid" />
      <LockScreen />
      <Dashboard />
    </div>
  );
}
