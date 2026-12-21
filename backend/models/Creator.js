import mongoose from "mongoose";
import { str } from "./helpers.js";

const Sketch = mongoose.model("Sketch", new mongoose.Schema({ title: str, date: str, img: str }));
const Book = mongoose.model("Book", new mongoose.Schema({ title: str, author: str, desc: str, cover: str }));
const Thought = mongoose.model("Thought", new mongoose.Schema({ date: str, text: str }));

export { Sketch, Book, Thought };
