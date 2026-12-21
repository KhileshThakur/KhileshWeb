import mongoose from "mongoose";
import { str, strs } from "./helpers.js";

const Skill = mongoose.model("Skill", new mongoose.Schema({
  category: str,
  name: str,
  level: str,
  icon: String,
  xp: { type: String, default: "0 Yrs" },
}));

const Project = mongoose.model("Project", new mongoose.Schema({
  title: str,
  desc: str,
  tech: strs,
  year: str,
  image: String,
  sourceLink: String,
  liveLink: String,
  status: String,
}));

const DeveloperService = mongoose.model("Service", new mongoose.Schema({
  title: str,
  icon: str,
  desc: str,
  tags: strs,
}));

export { Skill, Project, DeveloperService };
