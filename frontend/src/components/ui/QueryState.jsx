import { Loader2 } from "lucide-react";

export const LoadingState = ({ label = "Loading..." }) => (
  <div className="loading-state"><Loader2 className="spinner" size={18} /> {label}</div>
);

export const ErrorState = ({ message = "Something went wrong." }) => (
  <div className="error-state">{message}</div>
);
