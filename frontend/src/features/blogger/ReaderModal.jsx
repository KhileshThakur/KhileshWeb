import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import MDEditor from "@uiw/react-md-editor";

export const ReaderModal = ({ article, onClose }) => (
  <motion.div 
    className="modal-overlay"
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 50 }}
  >
    <div className="top-bar" style={{ padding: '1rem 2rem', background: '#030003', borderBottom: '1px solid #222' }}>
      <a className="back-btn" onClick={onClose}><LucideIcons.ArrowLeft size={20} /></a>
      <span style={{ marginLeft: '1rem', fontWeight: 600 }}>Reading Mode</span>
    </div>
    <div className="modal-content">
      <div style={{ marginBottom: '3rem', borderBottom: '1px solid #222', paddingBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          {article.tags?.map(t => <span key={t} className="tag-pill">#{t}</span>)}
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: '1.1', color: 'white', marginBottom: '1rem' }}>
          {article.title}
        </h1>
        <div style={{ color: '#888', fontFamily: 'monospace' }}>Written by Khilesh • {article.date}</div>
      </div>
      
     <div className="article-markdown-body">
        <div data-color-mode="dark">
          <MDEditor.Markdown source={article.content} />
        </div>
      </div>

    </div>
  </motion.div>
);

export default ReaderModal;
