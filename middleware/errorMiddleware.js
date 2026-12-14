// A small custom error that carries an HTTP status code (and optional list of problems)
export class AppError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

// Runs when no route matches the request (invalid API request)
export const notFound = (req, res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// One central place that turns every error into a clean JSON response
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong on the server";
  let errors = err.errors || [];

  // Mongoose validation failed (e.g. missing title, wrong enum value)
  if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => e.message);
    message = "Validation failed";
  }

  // Mongoose could not convert a value (e.g. a bad ObjectId or date)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for "${err.path}"`;
  }

  // Request body is not valid JSON
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  // Database problems (cannot reach MongoDB, timeouts, etc.)
  if (/Mongo|buffering timed out/i.test(err.name + err.message) && statusCode === 500) {
    message = "Database error. Please try again later.";
  }

  // In production never reveal internal details of unexpected errors
  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Internal server error";
  }

  if (statusCode === 500) console.error("💥", err);

  const body = { success: false, message };
  if (errors.length > 0) body.errors = errors;
  if (process.env.NODE_ENV !== "production" && statusCode === 500) body.stack = err.stack;

  res.status(statusCode).json(body);
};
