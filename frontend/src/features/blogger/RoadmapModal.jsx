import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";

export const RoadmapModal = ({ map, onClose }) => (
  <motion.div 
    className="modal-overlay"
    initial={{ opacity: 0, x: '100%' }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: '100%' }}
  >
    <div className="top-bar" style={{ padding: '1rem 2rem', background: '#030003', borderBottom: '1px solid #222' }}>
      <Link className="back-btn" onClick={onClose}><LucideIcons.ArrowLeft size={20} /></Link>
      <span style={{ marginLeft: '1rem', fontWeight: 600 }}>{map.title}</span>
    </div>
    <div className="modal-content">
      <div className="flow-container">
        {map.steps?.map((step, i) => (
          <div key={i} className="flow-step">
            <div className="flow-title">{step.title}</div>
            <div className="flow-desc">{step.desc}</div>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

export default RoadmapModal;
