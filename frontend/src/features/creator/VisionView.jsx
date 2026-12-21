import * as LucideIcons from "lucide-react";
import useResource from "../../hooks/useResource";
import { getCreatorThoughts } from "../../api/public-api";

export const VisionCard = ({ thought }) => (
  <div className="vision-card">
    <div style={{display: 'flex', justifyContent: 'space-between'}}>
      <div className="vision-date">{thought.date}</div>
      <LucideIcons.Feather className="vision-icon" size={24} color='#22d3ee' />
    </div>
    <p className="vision-text">"{thought.text}"</p>
  </div>
);

export const VisionView = () => {
  const { data: thoughts = [], fallback } = useResource("creator-thoughts", getCreatorThoughts);
  if (fallback) return fallback;

  return (
    <div className="view-container">
      <div className="section-header">
        <h2>Journal</h2>
        <p>Fragments of a creative mind.</p>
      </div>
      <div className="vision-grid">
        {thoughts.map((t, i) => <VisionCard key={t.id || t._id || i} thought={t} />)}
      </div>
    </div>
  );
};

export default VisionView;
