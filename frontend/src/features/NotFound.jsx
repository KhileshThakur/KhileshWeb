import { Link, useNavigate } from "react-router-dom";
import { OPEN_PALETTE_EVENT } from "../components/ui/CommandPalette";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>This page doesn't exist — it may have moved.</p>
      <div className="not-found-actions">
        <Link to="/">Back home</Link>
        <button onClick={() => navigate(-1)}>Go back</button>
        <button onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}>Search</button>
      </div>
    </div>
  );
}
