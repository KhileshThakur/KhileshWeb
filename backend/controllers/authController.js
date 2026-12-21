import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

export const loginAdmin = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = typeof username === "string" && (await User.findOne({ username }));

  if (!user || typeof password !== "string" || !(await user.matchPassword(password))) {
    return res.status(401).json({ error: "Invalid username or password" });
  }
  res.json({ _id: user._id, username: user.username, token: generateToken(user._id) });
});
