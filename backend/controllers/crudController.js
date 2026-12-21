import { asyncHandler } from "../utils/asyncHandler.js";

const notFoundError = () => Object.assign(new Error("Document not found"), { status: 404 });

// Generic CRUD handlers for any Mongoose model.
export const crudController = (Model) => ({
  getAll: asyncHandler(async (req, res) => {
    res.json(await Model.find());
  }),

  getOne: asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw notFoundError();
    res.json(doc);
  }),

  create: asyncHandler(async (req, res) => {
    res.status(201).json(await Model.create(req.body));
  }),

  update: asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) throw notFoundError();
    res.json(doc);
  }),

  delete: asyncHandler(async (req, res) => {
    if (!(await Model.findByIdAndDelete(req.params.id))) throw notFoundError();
    res.json({ message: "Deleted successfully" });
  }),
});
