import express from "express";
import { crudController } from "../controllers/crudController.js";
import { protect } from "../middleware/auth.js";

// Builds a router with: GET (public) and POST/PUT/DELETE (admin only).
//   resources = { skills: SkillModel, projects: ProjectModel, ... }
export const crudRouter = (resources) => {
  const router = express.Router();

  for (const [path, Model] of Object.entries(resources)) {
    const c = crudController(Model);
    router.route(`/${path}`).get(c.getAll).post(protect, c.create);
    router.route(`/${path}/:id`).get(c.getOne).put(protect, c.update).delete(protect, c.delete);
  }
  return router;
};
