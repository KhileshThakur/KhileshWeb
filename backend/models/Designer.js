import mongoose from "mongoose";
import { str, strs } from "./helpers.js";

const Gallery = mongoose.model("Gallery", new mongoose.Schema({
  title: str,
  category: str,
  image: str,
  tags: strs,
  link: String,
}));

const Tool = mongoose.model("Tool", new mongoose.Schema({
  name: str,
  icon: str,
  level: str,
}));

const DesignerService = mongoose.model("DesignerService", new mongoose.Schema({
  title: str,
  icon: str,
  desc: str,
  items: strs,
}));

export { Gallery, Tool, DesignerService };
