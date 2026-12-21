// Central error handling: one place decides status codes and response shape.
export const notFound = (req, res) =>
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });

export const errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  if (process.env.NODE_ENV !== "test") console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : "Server error" });
};
