import { useState, useMemo } from "react";
import * as LucideIcons from "lucide-react";
import useResource from "../../hooks/useResource";
import { getBloggerRoadmaps } from "../../api/public-api";

export const RoadmapsView = ({ onSelect }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: roadmaps = [], fallback } = useResource("blogger-roadmaps", getBloggerRoadmaps);

  // Filter Roadmaps
  const filteredRoadmaps = useMemo(() => {
    if (!searchQuery) return roadmaps;
    const lowerQuery = searchQuery.toLowerCase();

    return roadmaps.filter(map => 
      map.title?.toLowerCase().includes(lowerQuery) || 
      map.level?.toLowerCase().includes(lowerQuery)
    );
  }, [roadmaps, searchQuery]);
  if (fallback) return fallback;

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Roadmaps</h2>
          <p className="section-desc">Learning Paths</p>
        </div>
        {/* ADDED SEARCH BAR */}
        <div className="search-bar">
          <LucideIcons.Search size={18} color="#666" />
          <input 
            type="text" 
            placeholder="Search roadmaps..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      <div className="grid-layout">
        {filteredRoadmaps.length > 0 ? (
          filteredRoadmaps.map((map, i) => (
            <div key={map.id || map._id || i} className="knowledge-card roadmap-body" onClick={() => onSelect(map)}>
              <LucideIcons.Map size={60} className="roadmap-icon-bg" />
              <LucideIcons.Target size={40} color="var(--accent)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>{map.title}</h3>
              <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent)' }}>{map.level}</div>
            </div>
          ))
        ) : (
          <div className="empty-search" style={{ gridColumn: "1/-1", textAlign: "center", color: "#666", padding: "2rem" }}>
             No roadmaps found matching "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
};

export default RoadmapsView;
