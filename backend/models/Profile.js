import mongoose from "mongoose";

const meta = { title: String, id: String, icon: String };

// Every profile section = shared `meta` + its own fields.
const section = (fields) => ({ meta, ...fields });

const profileSchema = new mongoose.Schema({
  header: {
    name: { type: String, default: "Khilesh T." },
    role: { type: String, default: "FULL_STACK_ARCHITECT" },
    avatar: { type: String, default: "" },
  },
  stats: [{ label: String, value: String }],
  contact: [{ icon: String, label: String, text: String, href: String }],
  resume: {
    label: { type: String, default: "Download Resume" },
    href: String,
  },
  sections: {
    manifesto: section({ paragraphs: [String], highlights: [String] }),
    experience: section({ items: [{ role: String, company: String, date: String, desc: String }] }),
    education: section({ items: [{ degree: String, school: String, date: String, desc: String }] }),
    skills: section({ items: [{ name: String, val: Number }] }),
    hobbies: section({ items: [{ name: String, icon: String }] }),
    techStack: section({ items: [{ title: String, subtitle: String, icon: String }] }),
    focus: section({ items: [{ name: String, status: String, icon: String }] }),
    worldview: section({ text: String }),
  },
});

export default mongoose.model("Profile", profileSchema);
