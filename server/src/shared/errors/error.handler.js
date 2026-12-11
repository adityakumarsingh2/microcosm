export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let code = error.code || "INTERNAL_SERVER_ERROR";
  let message = error.message || "Internal server error";

  if (error.name === "MulterError") {
    statusCode = 400;
    code = error.code || "UPLOAD_ERROR";
  } else if (error.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = "Invalid identifier format";
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}
