const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500
  return res.status(statusCode).json({
    message: err.message || "Server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  })
}

export default errorHandler