export function notFound(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid movie ID" });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ success: false, message: "Image must be 2 MB or smaller" });
  }
  const status = err.status || (err.name === "ValidationError" ? 400 : 500);
  res.status(status).json({ success: false, message: err.message || "Server error" });
}