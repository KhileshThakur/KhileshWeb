import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as LucideIcons from "lucide-react";
import useResource from "../../hooks/useResource";
import { getDesignerGallery } from "../../api/public-api";

export const GalleryView = () => {
  const [filter, setFilter] = useState("All");
  const { data: items = [], fallback } = useResource("designer-gallery", getDesignerGallery);

  const categories = useMemo(() => {
    if (!items.length) return [];
    const uniqueCats = new Set(items.map((item) => item.category));
    return ["All", ...Array.from(uniqueCats)];
  }, [items]);

  const filteredItems = filter === "All" ? items : items.filter((item) => item.category === filter);
  if (fallback) return fallback;

  return (
    <div>
      <div className="gallery-header">
        <div className="gallery-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${filter === cat ? "active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="gallery-grid">
        <AnimatePresence>
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id || index}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="gallery-item"
            >
              <div className="gallery-img-wrapper">
                <img src={item.image} alt={item.title} className="gallery-img" />
                <div className="gallery-overlay">
                  <div>
                    <div className="gallery-title">{item.title}</div>
                    <div className="gallery-tag">
                      {Array.isArray(item.tags) ? item.tags.join(" • ") : item.tags}
                    </div>
                  </div>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="gallery-link">
                      <LucideIcons.ExternalLink size={14} /> View Project
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default GalleryView;
