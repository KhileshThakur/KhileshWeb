import express from "express";
import { crudRouter } from "./crudRouter.js";
import { loginAdmin } from "../controllers/authController.js";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import { protect } from "../middleware/auth.js";

import { Skill, Project, DeveloperService } from "../models/Developer.js";
import { Gallery, Tool, DesignerService } from "../models/Designer.js";
import { Sketch, Book, Thought } from "../models/Creator.js";
import { Snippet, Roadmap, Article } from "../models/Blogger.js";

// Single source of truth for every /api resource.
export const RESOURCES = {
  developer: { skills: Skill, projects: Project, services: DeveloperService },
  designer: { gallery: Gallery, tools: Tool, services: DesignerService },
  creator: { sketches: Sketch, books: Book, thoughts: Thought },
  blogger: { snippets: Snippet, roadmaps: Roadmap, articles: Article },
};

const api = express.Router();

api.post("/auth/login", loginAdmin);
api.route("/profile").get(getProfile).patch(protect, updateProfile);
for (const [group, resources] of Object.entries(RESOURCES)) {
  api.use(`/${group}`, crudRouter(resources));
}

export default api;
