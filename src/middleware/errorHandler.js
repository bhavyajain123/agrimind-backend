
import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";
import env from "../config/environment.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let error = err;

  if (err.code === 11000) {
    error = new ApiError(
      409,
      "A record with this information already exists"
    );
  }

  else if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map(
      (item) => item.message
    );

    error = new ApiError(
      400,
      "Database validation failed",
      errors
    );
  }

  else if (err.name === "CastError") {
    error = new ApiError(
      400,
      "Invalid resource identifier"
    );
  }

  else if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    "body" in err
  ) {
    error = new ApiError(
      400,
      "Invalid JSON request body"
    );
  }

  else if (!(err instanceof ApiError)) {
    error = new ApiError(
      500,
      "Internal server error"
    );
  }
  logger.error("API request failed", {
    method: req.method,
    url: req.originalUrl,
    statusCode: error.statusCode,
    message: err.message,
    stack: err.stack,
  });


  const response = {
    success: false,
    message: error.message,
    errors: error.errors || [],
  };

  if (env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  return res.status(error.statusCode).json(response);
};

export default errorHandler;
