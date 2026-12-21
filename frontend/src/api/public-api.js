import { request } from "./client";

const list = (path) => () => request(`/api/${path}`);
const byId = (path) => (id) => request(`/api/${path}/${id}`);

// Developer
export const getDeveloperSkills = list("developer/skills");
export const getDeveloperSkillById = byId("developer/skills");
export const getDeveloperProjects = list("developer/projects");
export const getDeveloperProjectById = byId("developer/projects");
export const getDeveloperServices = list("developer/services");
export const getDeveloperServiceById = byId("developer/services");

// Designer
export const getDesignerGallery = list("designer/gallery");
export const getDesignerGalleryItemById = byId("designer/gallery");
export const getDesignerTools = list("designer/tools");
export const getDesignerToolById = byId("designer/tools");
export const getDesignerServices = list("designer/services");
export const getDesignerServiceById = byId("designer/services");

// Creator
export const getCreatorSketches = list("creator/sketches");
export const getCreatorSketchById = byId("creator/sketches");
export const getCreatorBooks = list("creator/books");
export const getCreatorBookById = byId("creator/books");
export const getCreatorThoughts = list("creator/thoughts");
export const getCreatorThoughtById = byId("creator/thoughts");

// Blogger
export const getBloggerSnippets = list("blogger/snippets");
export const getBloggerSnippetById = byId("blogger/snippets");
export const getBloggerRoadmaps = list("blogger/roadmaps");
export const getBloggerRoadmapById = byId("blogger/roadmaps");
export const getBloggerArticles = list("blogger/articles");
export const getBloggerArticleById = byId("blogger/articles");

// Profile
export const getProfile = list("profile");
