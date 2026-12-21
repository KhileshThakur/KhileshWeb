import mongoose from "mongoose";
import { str, strs } from "./helpers.js";

const Snippet = mongoose.model("Snippet", new mongoose.Schema({ cat: str, title: str, code: str }));

const Roadmap = mongoose.model("Roadmap", new mongoose.Schema({
  title: str,
  level: str,
  steps: { type: [{ title: String, desc: String }], required: true },
}));

const Article = mongoose.model("Article", new mongoose.Schema({
  title: str,
  date: str,
  tags: strs,
  image: str,
  desc: str,
  content: str,
}));

export { Snippet, Roadmap, Article };
