// controllers/authController.js: sign up, log in, and "who am I?"
import User from '../models/User.js';
import { createToken } from '../middleware/auth.js';

// POST /api/auth/register  (anyone): creates a CUSTOMER account
export async function register(req, res) {
  const { name, email, password, phone, address } = req.body;
  // role is NOT read from the request, so nobody can sign up as an admin
  const user = await User.create({ name, email, password, phone, address });
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
}

// POST /api/auth/login  (anyone)
export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  // password has select:false, so we ask for it here to compare
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json({ token: createToken(user), user: publicUser(user) });
}

// GET /api/auth/me  (logged in): used to stay logged in (session) after a refresh
export async function getMe(req, res) {
  res.json(publicUser(req.user));
}

// Only send safe fields back (never the password)
export function publicUser(user) {
  const { _id, name, email, role, phone, address } = user;
  return { _id, name, email, role, phone, address };
}