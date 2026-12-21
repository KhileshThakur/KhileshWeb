import { Navigate } from "react-router-dom";
import { TOKEN_KEY } from "../api/client";

// Redirects to /login unless an admin token exists.
const ProtectedRoute = ({ children }) =>
  localStorage.getItem(TOKEN_KEY) ? children : <Navigate to="/login" replace />;

export default ProtectedRoute;
