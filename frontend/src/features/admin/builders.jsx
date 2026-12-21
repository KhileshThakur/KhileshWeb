import * as Icons from "lucide-react";
import { SECTION_CONFIG, LIST_FIELDS } from "./schemas";

/* --- Small reusable inputs. onChange always receives the plain value. --- */
const csvToArray = (s) => s.split(",").map((x) => x.trim());

const Input = ({ value, onChange, mini, ...rest }) => (
  <input className={`input-field ${mini ? "mini" : ""}`} value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />
);

const TextArea = ({ value, onChange, rows = 4, mini }) => (
  <textarea className={`input-field ${mini ? "mini" : ""}`} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
);

const Labeled = ({ label, full, children }) => (
  <div className={full ? "full-span" : ""}><label>{label}</label>{children}</div>
);

// Update one key of an object value: set("name")(v)
const patch = (value, onChange) => (key) => (v) => onChange({ ...value, [key]: v });

/* --- Editable list of cards (contact, stats, steps, section items) --- */
export const ListBuilder = ({ value = [], onChange, fields, titleKey = "title" }) => {
  const update = (i, key, v) => onChange(value.map((item, idx) => (idx === i ? { ...item, [key]: v } : item)));
  const add = () => onChange([...value, Object.fromEntries(fields.map((f) => [f.key, ""]))]);
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i));

  return (
    <div className="builder-container">
      {value.map((item, i) => (
        <div key={i} className="builder-card">
          <div className="builder-card-header">
            <span>#{i + 1} {item[titleKey] || "New Item"}</span>
            <button type="button" onClick={() => remove(i)} className="btn-icon-sm delete"><Icons.X size={14} /></button>
          </div>
          <div className="builder-grid">
            {fields.map((f) => (
              <div key={f.key} className={`builder-field ${f.span ? "full-span" : ""}`}>
                <label>{f.label}</label>
                {f.type === "textarea"
                  ? <TextArea mini rows={2} value={item[f.key]} onChange={(v) => update(i, f.key, v)} />
                  : <Input mini placeholder={f.label} value={item[f.key]} onChange={(v) => update(i, f.key, v)} />}
              </div>
            ))}
          </div>
        </div>
      ))}
      <button type="button" onClick={add} className="btn-dashed">+ Add Item</button>
    </div>
  );
};

/* --- Profile pieces --- */
const HeaderBuilder = ({ value = {}, onChange }) => {
  const set = patch(value, onChange);
  return (
    <div className="builder-grid two-col">
      <Labeled label="Name"><Input value={value.name} onChange={set("name")} /></Labeled>
      <Labeled label="Role"><Input value={value.role} onChange={set("role")} /></Labeled>
      <Labeled label="Avatar URL" full><Input value={value.avatar} onChange={set("avatar")} /></Labeled>
    </div>
  );
};

const ResumeBuilder = ({ value = {}, onChange }) => {
  const set = patch(value, onChange);
  return (
    <div className="builder-grid two-col">
      <Input placeholder="Label" value={value.label} onChange={set("label")} />
      <Input placeholder="Link" value={value.href} onChange={set("href")} />
    </div>
  );
};

// Section "meta" (title + icon) shared by every profile section
const MetaBuilder = ({ value = {}, onChange, title }) => {
  const setMeta = patch(value.meta, (meta) => onChange({ ...value, meta }));
  return (
    <div className="builder-card mb-4">
      <div className="builder-card-header"><span>{title} Config</span></div>
      <div className="builder-grid two-col p-2">
        <Labeled label="Section Title"><Input mini value={value.meta?.title} onChange={setMeta("title")} /></Labeled>
        <Labeled label="Icon Name"><Input mini value={value.meta?.icon} onChange={setMeta("icon")} /></Labeled>
      </div>
    </div>
  );
};

const ManifestoBuilder = ({ value = {}, onChange }) => {
  const set = patch(value, onChange);
  return (
    <div className="builder-grid">
      <Labeled label="Meta Title">
        <Input value={value.meta?.title} onChange={(v) => onChange({ ...value, meta: { ...value.meta, title: v } })} />
      </Labeled>
      <Labeled label="Paragraphs (One per line)" full>
        <TextArea value={value.paragraphs?.join("\n")} onChange={(v) => set("paragraphs")(v.split("\n"))} />
      </Labeled>
      <Labeled label="Highlights (CSV)" full>
        <Input value={value.highlights?.join(", ")} onChange={(v) => set("highlights")(csvToArray(v))} />
      </Labeled>
    </div>
  );
};

const WorldviewBuilder = ({ value = {}, onChange }) => (
  <div>
    <MetaBuilder value={value} onChange={onChange} title="Worldview" />
    <TextArea value={value.text} onChange={(v) => onChange({ ...value, text: v })} />
  </div>
);

const SectionBuilder = ({ name, value = {}, onChange }) => {
  const { title, fields, titleKey } = SECTION_CONFIG[name];
  return (
    <div>
      <MetaBuilder value={value} onChange={onChange} title={title} />
      <ListBuilder value={value.items} onChange={(items) => onChange({ ...value, items })} fields={fields} titleKey={titleKey} />
    </div>
  );
};

const WritePadInput = ({ value, onChange }) => (
  <div
    className="writepad-trigger"
    onClick={() => window.dispatchEvent(new CustomEvent("openWordPad", { detail: { initialValue: value || "", onSave: onChange } }))}
  >
    <Icons.FileEdit size={24} className="text-teal" />
    <div className="trigger-text"><span>Edit Content in WordPad</span><small>{value?.length || 0} characters</small></div>
  </div>
);

/* --- One entry point: render the right input for a schema field --- */
export const FieldInput = ({ field, value, onChange }) => {
  const { type, key } = field;

  if (type.startsWith("list:")) {
    const { fields, titleKey } = LIST_FIELDS[type.slice(5)];
    return <ListBuilder value={value} onChange={onChange} fields={fields} titleKey={titleKey} />;
  }
  switch (type) {
    case "profile_header": return <HeaderBuilder value={value} onChange={onChange} />;
    case "profile_resume": return <ResumeBuilder value={value} onChange={onChange} />;
    case "section_manifesto": return <ManifestoBuilder value={value} onChange={onChange} />;
    case "section_worldview": return <WorldviewBuilder value={value} onChange={onChange} />;
    case "section": return <SectionBuilder name={key.split(".")[1]} value={value} onChange={onChange} />;
    case "writepad_trigger": return <WritePadInput value={value} onChange={onChange} />;
    case "textarea": return <TextArea value={value} onChange={onChange} />;
    case "array": return <Input placeholder="CSV" value={Array.isArray(value) ? value.join(", ") : value} onChange={(v) => onChange(csvToArray(v))} />;
    default: return <Input type={type} value={value} onChange={onChange} />;
  }
};
