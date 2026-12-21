import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as LucideIcons from "lucide-react";
import useResource from "../../hooks/useResource";
import { getCreatorSketches } from "../../api/public-api";

export const SketchCard = ({ sketch, onClick }) => (
  <motion.div
    className="sketch-card"
    onClick={onClick}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className="sketch-frame">
      <img src={sketch.img} alt={sketch.title} className="sketch-img" />
    </div>
    <div className="sketch-info">
      <div className="sketch-title">{sketch.title}</div>
      <div className="sketch-date">{sketch.date}</div>
    </div>
  </motion.div>
);

export const SketchesView = () => {
  const [selectedImg, setSelectedImg] = useState(null);

  const { data: sketches = [], fallback } = useResource("creator-sketches", getCreatorSketches);
  if (fallback) return fallback;

  return (
    <div className="view-container">
      <div className="section-header">
        <h2>Artworks</h2>
        <span className="header-line"></span>
        <span className="header-count">0{sketches.length} ITEMS</span>
      </div>

      <div className="gallery-grid">
        {sketches.map((s, i) => (
          <SketchCard
            key={s.id || s._id || i}
            sketch={s}
            onClick={() => setSelectedImg(s)}
          />
        ))}
      </div>

      <AnimatePresence>
        {selectedImg && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImg(null)}
          >
            <div className="img-modal" onClick={e => e.stopPropagation()}>
              <button className="close-modal" onClick={() => setSelectedImg(null)}>
                <LucideIcons.X size={24} />
              </button>

              <img src={selectedImg.img} alt={selectedImg.title} />
              <div className="modal-caption">{selectedImg.title}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SketchesView;
