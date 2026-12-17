const errorHandler = (err, req, res, next) => {
  console.error("ERROR:", err);

  if (res.headersSent) {
    return next(err);
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Invalid product data",
      errors: Object.values(err.errors || {}).map(({ path, message }) => ({
        field: path,
        message
      }))
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: err.path ? `Invalid value for ${err.path}` : "Invalid product ID or field value"
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];

    return res.status(409).json({
      success: false,
      message: field
        ? `${field} already exists`
        : "A product with this value already exists"
    });
  }

  if (err.name === "DocumentNotFoundError") {
    return res.status(404).json({
      success: false,
      message: "Requested resource not found"
    });
  }

  const requestedStatusCode = Number(err.statusCode);
  const statusCode = Number.isInteger(requestedStatusCode) &&
    requestedStatusCode >= 400 &&
    requestedStatusCode <= 599
    ? requestedStatusCode
    : 500;

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500
      ? "Internal Server Error"
      : err.message || "Request failed"
  });
};

export default errorHandler;
