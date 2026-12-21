import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import useResource from "../../hooks/useResource";
import { getBloggerArticles } from "../../api/public-api";

export const ArticleCard = ({ article, onClick }) => (
  <motion.div 
    className="knowledge-card"
    onClick={onClick}
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3 }}
  >
    <div className="card-cover">
      <img src={article.image} alt={article.title} />
    </div>
    <div className="card-content">
      <div className="card-meta">
        <LucideIcons.Calendar size={12} /> {article.date}
      </div>
      <h3 className="card-title">{article.title}</h3>
      <p className="card-desc">{article.desc}</p>
      <div className="card-tags">
        {article.tags?.map(tag => (
          <span key={tag} className="tag-pill">#{tag}</span>
        ))}
      </div>
    </div>
  </motion.div>
);

export const FeedView = ({ onSelect }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: articles = [], fallback } = useResource("blogger-articles", getBloggerArticles);

  const filteredArticles = useMemo(() => {
    if (!searchQuery) return articles;
    const lowerQuery = searchQuery.toLowerCase();
    
    return articles.filter(article => 
      article.title?.toLowerCase().includes(lowerQuery) ||
      article.desc?.toLowerCase().includes(lowerQuery) ||
      article.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }, [articles, searchQuery]);
  if (fallback) return fallback;

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Articles</h2>
          <p className="section-desc">Docs & Guides</p>
        </div>
        <div className="search-bar">
          <LucideIcons.Search size={18} color="#666" />
          <input 
            type="text" 
            placeholder="Search articles..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      <div className="grid-layout">
        {filteredArticles.length > 0 ? (
          filteredArticles.map((a, i) => (
            <ArticleCard key={a.id || a._id || i} article={a} onClick={() => onSelect(a)} />
          ))
        ) : (
          <div className="empty-search" style={{ gridColumn: "1/-1", textAlign: "center", color: "#666", padding: "2rem" }}>
             No articles found matching "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedView;
