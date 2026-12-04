// middleware/errorHandler.js: turns every error into a clear JSON reply.
// Express 5 sends any error thrown in a route straight here.

// No route matched the URL
export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
}

// Any error thrown in a controller ends up here
// (Express knows this is the error handler because it has 4 parameters)
export function errorHandler(err, req, res, next) {
  // Data broke a rule in the model (required, min, enum...)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  // An id in the URL isn't a valid MongoDB id
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid id: ${err.value}` });
  }
  // A unique field (email, dish name) already exists
  if (err.code === 11000) {
    return res.status(409).json({ message: `${Object.keys(err.keyValue)[0]} already exists` });
  }
  // Anything else is a server bug
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
}