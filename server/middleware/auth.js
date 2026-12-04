// middleware/auth.js: checks WHO is calling (authentication) and
// WHAT they're allowed to do (authorization).
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Make a login token. It holds the user's id and is valid for 1 day (the "session").
export function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
}

// protect: only logged-in users get past this point.
// The client must send the header  Authorization: Bearer <token>
export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please log in first' });
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // fails if fake or expired
    req.user = await User.findById(decoded.id); // now every route knows who is calling
    if (!req.user) return res.status(401).json({ message: 'User no longer exists' });
    next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired, please log in again' });
  }
}

// adminOnly: use AFTER protect. Blocks customers from admin features.
export function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admins only' });
  }
  next();
}

// Is this the owner of the record, or an admin?
export function isOwnerOrAdmin(user, ownerId) {
  return user.role === 'admin' || String(ownerId) === String(user._id);
}