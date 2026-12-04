// routes/userRoutes.js: every route here needs a login (protect)
import { Router } from 'express';
import { getUsers, getUser, updateUser, deleteUser } from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, adminOnly, getUsers);
router.get('/:id', protect, getUser); // the controller checks "admin or yourself"
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, adminOnly, deleteUser);

export default router;