import { Fragment } from "react";
import * as Icons from "lucide-react";

const Card = ({ icon: Icon, title, className = "", children }) => (
  <div className={`preview-card ${className}`}>
    <h4><Icon size={14} /> {title}</h4>
    {children}
  </div>
);

// Render a lucide icon by its string name, with a fallback.
const NamedIcon = ({ name, fallback = "Circle", ...props }) => {
  const Icon = Icons[name] || Icons[fallback];
  return <Icon {...props} />;
};

const Timeline = ({ items, renderItem }) => (
  <div className="timeline-list">{items?.map((item, i) => <Fragment key={i}>{renderItem(item)}</Fragment>)}</div>
);

const ProfilePreview = ({ data, onEdit }) => {
  if (!data) return <div className="empty-state">No Data Found</div>;
  const { header, resume, contact, stats, sections = {} } = data;
  const titleOf = (name, fallback) => sections[name]?.meta?.title || fallback;

  return (
    <div className="profile-preview">
      <div className="preview-header">
        <img src={header?.avatar} alt="avatar" className="preview-avatar" />
        <div>
          <h2>{header?.name || "No Name"}</h2>
          <p>{header?.role || "NO_ROLE"}</p>
          <div className="resume-tag">
            <Icons.FileText size={14} />
            <a href={resume?.href} target="_blank" rel="noreferrer">{resume?.label || "Resume"}</a>
          </div>
        </div>
        <button className="btn-primary ml-auto" onClick={onEdit}><Icons.Edit3 size={16} /> Edit Profile</button>
      </div>

      <div className="preview-grid">
        <Card icon={Icons.Link} title="Connect">
          <div className="pill-list">
            {contact?.map((c, i) => (
              <a key={i} href={c.href} target="_blank" rel="noreferrer" className="info-pill">
                <NamedIcon name={c.icon} fallback="Link" size={12} /> {c.label}
              </a>
            ))}
          </div>
        </Card>

        <Card icon={Icons.BarChart2} title="Vital Stats" className="wide">
          <div className="stats-row">
            {stats?.map((s, i) => (
              <div key={i} className="stat-box"><span className="val">{s.value}</span><span className="lbl">{s.label}</span></div>
            ))}
          </div>
        </Card>

        <Card icon={Icons.Terminal} title={titleOf("manifesto", "Manifesto")} className="full">
          <div className="manifesto-content">{sections.manifesto?.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}</div>
          <div className="pill-list mt-2">
            {sections.manifesto?.highlights?.map((h, i) => <span key={i} className="highlight-tag">#{h}</span>)}
          </div>
        </Card>

        <Card icon={Icons.Briefcase} title={titleOf("experience", "Experience")} className="wide">
          <Timeline items={sections.experience?.items} renderItem={(item) => (
            <div className="timeline-item">
              <div className="time-head"><strong>{item.role}</strong><span className="accent-text">@ {item.company}</span></div>
              <div className="time-date">{item.date}</div>
              <p className="time-desc">{item.desc}</p>
            </div>
          )} />
        </Card>

        <Card icon={Icons.Zap} title={titleOf("focus", "Focus")}>
          <div className="focus-list">
            {sections.focus?.items?.map((f, i) => (
              <div key={i} className="focus-item">
                <div className="focus-icon"><NamedIcon name={f.icon} size={16} /></div>
                <div><div className="focus-name">{f.name}</div><div className="focus-status">{f.status}</div></div>
              </div>
            ))}
          </div>
        </Card>

        <Card icon={Icons.Layers} title={titleOf("techStack", "Tech Stack")} className="wide">
          <div className="tech-grid">
            {sections.techStack?.items?.map((t, i) => (
              <div key={i} className="tech-item">
                <NamedIcon name={t.icon} fallback="Code" size={20} className="text-teal mb-2" />
                <span className="t-title">{t.title}</span><span className="t-sub">{t.subtitle}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card icon={Icons.Cpu} title={titleOf("skills", "Skills")}>
          <div className="skills-list">
            {sections.skills?.items?.map((s, i) => (
              <div key={i} className="skill-row"><span>{s.name}</span><div className="skill-bar"><div style={{ width: `${s.val}%` }} /></div></div>
            ))}
          </div>
        </Card>

        <Card icon={Icons.GraduationCap} title={titleOf("education", "Education")} className="full education">
          <Timeline items={sections.education?.items} renderItem={(item) => (
            <div className="timeline-item compact">
              <strong>{item.degree}</strong><div className="text-dim">{item.school}</div><small>{item.date}</small>
            </div>
          )} />
        </Card>

        <Card icon={Icons.Globe} title={titleOf("worldview", "Worldview")} className="full">
          <p className="worldview-text">"{sections.worldview?.text}"</p>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePreview;
