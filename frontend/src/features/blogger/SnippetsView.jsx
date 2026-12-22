import { useState, useMemo } from "react";
import * as LucideIcons from "lucide-react";
import useToast from "../../hooks/useToast";
import useResource from "../../hooks/useResource";
import { getBloggerSnippets } from "../../api/public-api";

export const SnippetsView = () => {
  const [filterText, setFilterText] = useState("");
  const toast = useToast();
  const [pickedSnippet, setSelectedSnippet] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Fetch Snippets
  const { data: snippets = [], fallback } = useResource("blogger-snippets", getBloggerSnippets);

  // Grouping Logic
  const groupedSnippets = useMemo(() => {
    const groups = {};
    snippets.forEach(s => {
      if (filterText && !s.title.toLowerCase().includes(filterText.toLowerCase())) return;
      const category = s.cat || "General";
      if (!groups[category]) groups[category] = [];
      groups[category].push(s);
    });
    return groups;
  }, [snippets, filterText]);

  const selectedSnippet = pickedSnippet ?? snippets[0]; // default to the first snippet

  const handleCopy = (code, id) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedId(id);
      toast.success("Snippet copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    });
  };
  if (fallback) return fallback;

  return (
    <div className="vault-layout">
      {/* Left Sidebar: List */}
      <div className="vault-sidebar">
        <div className="vault-search">
          <div className="mini-search">
            <LucideIcons.Search size={14} color="#666" />
            <input 
              type="text" 
              placeholder="Filter snippets..." 
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>
        </div>
        
        {Object.keys(groupedSnippets).length > 0 ? (
          Object.keys(groupedSnippets).map(cat => (
            <div key={cat} className="vault-cat-section">
              <div className="vault-cat-title"><LucideIcons.Folder size={12} /> {cat}</div>
              {groupedSnippets[cat].map(snip => (
                <div 
                  key={snip.id || snip._id}
                  className={`vault-item ${selectedSnippet?._id === snip._id ? 'active' : ''}`}
                  onClick={() => setSelectedSnippet(snip)}
                >
                  <LucideIcons.FileCode size={14} />
                  <span className="vault-item-text">{snip.title}</span>
                </div>
              ))}
            </div>
          ))
        ) : (
          <div style={{padding:'1rem', color:'#666', fontSize:'0.8rem'}}>No snippets found.</div>
        )}
      </div>

      {/* Right: Code Editor */}
      <div className="vault-editor">
        {selectedSnippet ? (
          <>
            <div className="editor-header">
              <div style={{display:'flex', alignItems:'center'}}>
                <span className="editor-title">{selectedSnippet.title}</span>
                <span className="editor-lang">{selectedSnippet.cat}</span>
              </div>
              <button className="copy-btn" onClick={() => handleCopy(selectedSnippet.code, selectedSnippet._id)}>
                {copiedId === selectedSnippet._id ? <LucideIcons.CheckCircle2 size={14} color="var(--accent)" /> : <LucideIcons.Copy size={14} />}
                {copiedId === selectedSnippet._id ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="editor-content">
              <code>{selectedSnippet.code}</code>
            </pre>
          </>
        ) : (
          <div className="empty-state">Select a snippet to view code</div>
        )}
      </div>
    </div>
  );
};

export default SnippetsView;
