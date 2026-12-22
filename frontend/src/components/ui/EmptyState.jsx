import { Inbox } from "lucide-react";

export default function EmptyState({ icon: Icon = Inbox, title = "Nothing here yet", message }) {
  return (
    <div className="empty-state-box">
      <Icon size={32} />
      <h4>{title}</h4>
      {message && <p>{message}</p>}
    </div>
  );
}
