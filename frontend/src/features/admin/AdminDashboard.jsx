import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";

import ConfirmDialog from "../../components/ui/ConfirmDialog";
import useToast from "../../hooks/useToast";
import WordPad from "../../components/WordPad/WordPad";
import { TOKEN_KEY } from "../../api/client";
import { SCHEMAS } from "./schemas";
import { FieldInput } from "./builders";
import ProfilePreview from "./ProfilePreview";

import "./admin.css";

/* --- Helpers: read/write values at a dotted path like "sections.skills" --- */
const getPath = (obj, path) => path.split(".").reduce((acc, k) => acc?.[k], obj);

const setPath = (obj, path, value) => {
  const [head, ...rest] = path.split(".");
  return { ...obj, [head]: rest.length ? setPath(obj[head] || {}, rest.join("."), value) : value };
};

const Spinner = ({ size = 20 }) => <Icons.Loader2 className="animate-spin" size={size} />;

/* --- Slide-in editor for a single item --- */
const EditModal = ({ schema, item, onClose, onSave, isSaving, error }) => {
  const [formData, setFormData] = useState(() => structuredClone(item));

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop">
      <motion.div className="modal-panel" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
        <div className="modal-header">
          <h3>{item._id ? "Edit" : "New"} {schema.title}</h3>
          <button onClick={onClose} className="btn-icon"><Icons.X size={20} /></button>
        </div>
        <form className="modal-form" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          {schema.fields.map((field) => (
            <div key={field.key} className="form-group">
              <label className="field-label">{field.label}</label>
              <FieldInput
                field={field}
                value={getPath(formData, field.key)}
                onChange={(v) => setFormData((prev) => setPath(prev, field.key, v))}
              />
            </div>
          ))}
          {error && <div className="error-state">Save failed: {error.message}</div>}
          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={isSaving}>
              {isSaving ? <Spinner /> : "Save Changes"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* --- Table of items for list resources --- */
const DataTable = ({ schema, items, onEdit, onDelete }) => (
  <div className="table-wrapper">
    <table className="data-table">
      <thead>
        <tr>
          <th className="id-col">ID</th>
          {schema.columns.map((c) => <th key={c.key}>{c.label}</th>)}
          <th className="action-col">Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item._id}>
            <td className="id-col code-font">{item._id.slice(-4)}</td>
            {schema.columns.map((c) => <td key={c.key}>{c.format ? c.format(item[c.key]) : item[c.key]}</td>)}
            <td className="action-col">
              <button onClick={() => onEdit(item)} className="table-btn edit"><Icons.Edit3 size={14} /></button>
              <button onClick={() => onDelete(item)} className="table-btn delete"><Icons.Trash2 size={14} /></button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* --- Loads, lists, edits and deletes one resource --- */
const ResourceManager = ({ schemaKey }) => {
  const schema = SCHEMAS[schemaKey];
  const queryKey = ["admin", schemaKey];
  const queryClient = useQueryClient();
  const toast = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [search, setSearch] = useState("");

  const { data: raw, isLoading, error } = useQuery({ queryKey, queryFn: schema.fetchFn });
  const refresh = () => queryClient.invalidateQueries({ queryKey });

  // The profile endpoint wraps its payload in { data }
  const singleton = schema.isSingleton ? raw?.data ?? raw : null;
  const items = schema.isSingleton ? [] : raw || [];
  const visible = items.filter((i) => JSON.stringify(i).toLowerCase().includes(search.toLowerCase()));

  const deleteMut = useMutation({
    mutationFn: (id) => schema.apiResource.delete(id),
    onSuccess: () => { refresh(); setPendingDelete(null); toast.success("Deleted"); },
    onError: (err) => { setPendingDelete(null); toast.error(`Delete failed: ${err.message}`); },
  });

  const saveMut = useMutation({
    mutationFn: (data) =>
      schema.isSingleton ? schema.apiResource.update(data)
        : data._id ? schema.apiResource.update(data._id, data)
        : schema.apiResource.create(data),
    onSuccess: () => { refresh(); setEditingItem(null); toast.success("Saved successfully"); },
    onError: (err) => toast.error(`Save failed: ${err.message}`),
  });

  const closeModal = () => { saveMut.reset(); setEditingItem(null); };

  return (
    <div className="manager-container">
      <div className="manager-toolbar">
        <div className="toolbar-left">
          <h2>{schema.title}</h2>
          {!schema.isSingleton && <span className="count-pill">{items.length}</span>}
        </div>
        {!schema.isSingleton && (
          <div className="toolbar-right">
            <div className="search-bar">
              <Icons.Search size={16} />
              <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={() => setEditingItem({})}><Icons.Plus size={16} /> New</button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="loading-state"><Spinner size={32} /> Loading...</div>
      ) : error ? (
        <div className="error-state">Failed to load: {error.message}</div>
      ) : (
        <div className="content-viewport">
          {schema.isSingleton
            ? <ProfilePreview data={singleton} onEdit={() => setEditingItem(singleton || {})} />
            : <DataTable schema={schema} items={visible} onEdit={setEditingItem} onDelete={setPendingDelete} />}
        </div>
      )}

      <AnimatePresence>
        {pendingDelete && (
          <ConfirmDialog
            title="Delete this entry?"
            message={`This ${schema.title.toLowerCase()} entry will be permanently removed.`}
            busy={deleteMut.isPending}
            onConfirm={() => deleteMut.mutate(pendingDelete._id)}
            onCancel={() => setPendingDelete(null)}
          />
        )}
        {editingItem && (
          <EditModal
            schema={schema}
            item={editingItem}
            onClose={closeModal}
            onSave={saveMut.mutate}
            isSaving={saveMut.isPending}
            error={saveMut.error}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* --- Page shell: sidebar navigation grouped by schema.group --- */
const NAV_GROUPS = Object.entries(SCHEMAS).reduce((groups, [key, { group }]) => {
  (groups[group] ||= []).push(key);
  return groups;
}, {});

const AdminDashboard = () => {
  const [activeKey, setActiveKey] = useState("profile");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    navigate("/login");
  };

  return (
    <div id="admin-page" className="admin-shell">
      <div className="mobile-header">
        <div className="brand">Admin<span className="text-teal">OS</span></div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="menu-btn"><Icons.Menu /></button>
      </div>

      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="sidebar-brand desktop-only">
          <Icons.Command className="text-teal" /> <span>Admin<span className="text-teal">OS</span></span>
        </div>
        <nav className="sidebar-nav">
          {Object.entries(NAV_GROUPS).map(([group, keys]) => (
            <div key={group} className="nav-group">
              <div className="group-label">{group}</div>
              {keys.map((key) => {
                const Icon = Icons[SCHEMAS[key].icon] || Icons.Circle;
                return (
                  <button
                    key={key}
                    className={`nav-item ${activeKey === key ? "active" : ""}`}
                    onClick={() => { setActiveKey(key); setMenuOpen(false); }}
                  >
                    <Icon size={18} /> {SCHEMAS[key].title}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button onClick={logout} className="logout-btn"><Icons.LogOut size={16} /> Disconnect</button>
        </div>
      </aside>

      <main className="admin-body"><ResourceManager key={activeKey} schemaKey={activeKey} /></main>
      <WordPad />
    </div>
  );
};

export default AdminDashboard;
