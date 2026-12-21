import { api } from "../../api/private-api";
import * as PublicApi from "../../api/public-api";

/* --- Field + column shorthands --- */
const text = (key, label) => ({ key, label, type: "text" });
const area = (key, label) => ({ key, label, type: "textarea" });
const csv = (key, label) => ({ key, label, type: "array" });
const col = (key, label, format) => ({ key, label, format });

const thumb = (src) =>
  src ? <img src={src} alt="preview" className="table-thumb" /> : <span className="text-dim">—</span>;
const image = (key, label) => col(key, label, thumb);

/* --- Profile sections: one config drives every section editor --- */
const sectionField = (name, label) => ({
  key: `sections.${name}`,
  label: `Section: ${label}`,
  type: "section",
});

// title shown in the editor, which field names each list row, and the row inputs
export const SECTION_CONFIG = {
  experience: { title: "Experience", titleKey: "company", fields: [text("role", "Role"), text("company", "Company"), text("date", "Date"), { ...area("desc", "Desc"), span: true }] },
  education: { title: "Education", titleKey: "degree", fields: [text("degree", "Degree"), text("school", "School"), text("date", "Date"), { ...area("desc", "Desc"), span: true }] },
  skills: { title: "Skills", titleKey: "name", fields: [text("name", "Skill Name"), text("val", "Value %")] },
  techStack: { title: "Tech Stack", titleKey: "title", fields: [text("title", "Title"), text("subtitle", "Subtitle"), text("icon", "Icon")] },
  hobbies: { title: "Hobbies", titleKey: "name", fields: [text("name", "Name"), text("icon", "Icon")] },
  focus: { title: "Focus Areas", titleKey: "name", fields: [text("name", "Name"), text("status", "Status"), text("icon", "Icon")] },
};

export const LIST_FIELDS = {
  contact: { titleKey: "label", fields: [text("label", "Label"), text("text", "Display Text"), text("href", "Link"), text("icon", "Icon")] },
  stats: { titleKey: "label", fields: [text("label", "Label"), text("value", "Value")] },
  steps: { titleKey: "title", fields: [text("title", "Title"), text("desc", "Desc")] },
};

/* --- Resource schemas --- */
const resource = (group, title, icon, fetchFn, apiResource, columns, fields) =>
  ({ group, title, icon, fetchFn, apiResource, columns, fields });

export const SCHEMAS = {
  profile: {
    group: "System",
    title: "Global Profile",
    icon: "UserCircle",
    isSingleton: true,
    fetchFn: PublicApi.getProfile,
    apiResource: api.profile,
    fields: [
      { key: "header", label: "Header Identity", type: "profile_header" },
      { key: "resume", label: "Resume Link", type: "profile_resume" },
      { key: "contact", label: "Contact Methods", type: "list:contact" },
      { key: "stats", label: "Key Stats", type: "list:stats" },
      { key: "sections.manifesto", label: "Section: Manifesto", type: "section_manifesto" },
      { key: "sections.worldview", label: "Section: Worldview", type: "section_worldview" },
      sectionField("experience", "Experience"),
      sectionField("education", "Education"),
      sectionField("skills", "Skills"),
      sectionField("techStack", "Tech Stack"),
      sectionField("hobbies", "Hobbies"),
      sectionField("focus", "Focus Areas"),
    ],
  },

  skills: resource("Developer", "Skills", "Code2", PublicApi.getDeveloperSkills, api.developer.skills,
    [col("name", "Name"), col("category", "Category"), col("level", "Lvl")],
    [text("category", "Category"), text("name", "Name"), text("icon", "Icon Name"), { ...text("level", "Level (1-5)"), type: "number" }, text("xp", "XP")]),

  projects: resource("Developer", "Projects", "FolderGit2", PublicApi.getDeveloperProjects, api.developer.projects,
    [image("image", "Img"), col("title", "Title")],
    [text("title", "Title"), area("desc", "Description"), text("image", "Image URL"), csv("tech", "Tech Stack (CSV)"), text("year", "Year"), text("status", "Status"), text("liveLink", "Link"), text("sourceLink", "Source Code Link")]),

  devServices: resource("Developer", "Services", "Server", PublicApi.getDeveloperServices, api.developer.services,
    [col("title", "Title")],
    [text("title", "Title"), area("desc", "Description"), text("icon", "Icon Name"), csv("tags", "Tags (CSV)")]),

  gallery: resource("Designer", "Gallery", "Image", PublicApi.getDesignerGallery, api.designer.gallery,
    [image("image", "Preview"), col("title", "Title")],
    [text("title", "Title"), text("category", "Category"), text("image", "Image URL"), csv("tags", "Tags (CSV)")]),

  tools: resource("Designer", "Tools", "PenTool", PublicApi.getDesignerTools, api.designer.tools,
    [col("name", "Name"), col("level", "Level")],
    [text("name", "Name"), text("icon", "Icon Name"), text("level", "Proficiency")]),

  designServices: resource("Designer", "Services", "Layers", PublicApi.getDesignerServices, api.designer.services,
    [col("title", "Title"), col("icon", "Icon")],
    [text("title", "Title"), text("icon", "Icon Name"), area("desc", "Description"), csv("items", "Items")]),

  books: resource("Creator", "Books", "BookOpen", PublicApi.getCreatorBooks, api.creator.books,
    [col("title", "Title"), col("author", "Author")],
    [text("title", "Title"), text("author", "Author"), area("desc", "Description"), text("cover", "Cover URL")]),

  sketches: resource("Creator", "Sketches", "Image", PublicApi.getCreatorSketches, api.creator.sketches,
    [image("img", "Image"), col("title", "Title"), col("date", "Date")],
    [text("title", "Title"), text("date", "Date"), text("img", "Image URL")]),

  vision: resource("Creator", "Thoughts", "MessageCircle", PublicApi.getCreatorThoughts, api.creator.thoughts,
    [col("date", "Date"), col("text", "Text")],
    [text("date", "Date"), area("text", "Text")]),

  articles: resource("Blogger", "Articles", "FileText", PublicApi.getBloggerArticles, api.blogger.articles,
    [col("title", "Title"), col("date", "Date")],
    [text("title", "Title"), area("desc", "Description"), text("date", "Date"), text("image", "Cover Image"), csv("tags", "Tags (CSV)"), { key: "content", label: "Content", type: "writepad_trigger" }]),

  snippets: resource("Blogger", "Snippets", "Code", PublicApi.getBloggerSnippets, api.blogger.snippets,
    [col("title", "Title"), col("cat", "Cat")],
    [text("title", "Title"), text("cat", "Category"), area("code", "Code")]),

  roadmaps: resource("Blogger", "Roadmaps", "Map", PublicApi.getBloggerRoadmaps, api.blogger.roadmaps,
    [col("title", "Title"), col("level", "Level")],
    [text("title", "Title"), text("level", "Level"), { key: "steps", label: "Steps", type: "list:steps" }]),
};
