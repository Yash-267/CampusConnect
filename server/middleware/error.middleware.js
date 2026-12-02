export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(err, _req, res, _next) {
  console.error("Global express error:", err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
}
