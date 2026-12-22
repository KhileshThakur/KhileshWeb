import { AlertCircle } from "lucide-react";

const SKELETON_COUNT = 6;

// Shimmering placeholder cards while data loads.
export const LoadingState = ({ label = "Loading..." }) => (
  <div className="loading-state" role="status" aria-busy="true">
    <div className="skeleton-grid">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => <div key={i} className="skeleton" />)}
    </div>
    <span className="loading-label">{label}</span>
  </div>
);

export const ErrorState = ({ message = "Something went wrong." }) => (
  <div className="error-state" role="alert"><AlertCircle size={18} /> {message}</div>
);
