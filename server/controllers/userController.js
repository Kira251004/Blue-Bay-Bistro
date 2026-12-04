// controllers/userController.js: manage user accounts.
// Admins can see and manage everyone. Customers can only see and edit themselves.
import User from '../models/User.js';
import { isOwnerOrAdmin } from '../middleware/auth.js';
import { publicUser } from './authController.js';

// GET /api/users  (admin)
export async function getUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users.map(publicUser));
}

// GET /api/users/:id  (admin, or the user themself)
export async function getUser(req, res) {
  if (!isOwnerOrAdmin(req.user, req.params.id)) {
    return res.status(403).json({ message: 'You can only view your own account' });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(publicUser(user));
}

// PUT /api/users/:id  (admin, or the user themself)
export async function updateUser(req, res) {
  if (!isOwnerOrAdmin(req.user, req.params.id)) {
    return res.status(403).json({ message: 'You can only edit your own account' });
  }
  const user = await User.findById(req.params.id).select('+password');
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { name, phone, address, password, role } = req.body;
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (address !== undefined) user.address = address;
  if (password) user.password = password; // gets hashed by the model before saving
  if (role !== undefined) {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Only admins can change roles' });
    user.role = role;
  }
  await user.save();
  res.json(publicUser(user));
}

// DELETE /api/users/:id  (admin)
export async function deleteUser(req, res) {
  if (String(req.user._id) === req.params.id) {
    return res.status(400).json({ message: "You can't delete your own admin account" });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: `${user.name} deleted` });
}