function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
      errors: messages,
    });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const fieldName = fields.length > 0 ? fields.join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldName}: record already exists`,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format`,
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode < 500 ? err.message : 'Internal server error';
  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
