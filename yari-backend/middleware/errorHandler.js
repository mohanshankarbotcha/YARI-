const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err.message);

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // Duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Already exists' });
  }

  // Bad ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired, please login again' });
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: `File too large. Max ${process.env.MAX_FILE_SIZE_MB}MB` });
  }

  // Default
  const status = err.statusCode || err.status || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Server error' : err.message;
  res.status(status).json({ success: false, message });
};

export default errorHandler;
