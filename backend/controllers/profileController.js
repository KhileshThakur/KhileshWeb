import Profile from "../models/Profile.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ok = (res, data) => res.json({ status: "success", data });

export const getProfile = asyncHandler(async (req, res) => {
  ok(res, (await Profile.findOne()) || null);
});

// Profile is a singleton: update the one document, creating it if missing.
export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOneAndUpdate({}, req.body, {
    new: true,
    runValidators: true,
    upsert: true,
    setDefaultsOnInsert: true,
  });
  ok(res, profile);
});
