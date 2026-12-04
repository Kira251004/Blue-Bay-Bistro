// routes/menuRoutes.js: which URL runs which controller function.
import { Router } from 'express';
import { getMenu, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menuController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', getMenu); // anyone can view the menu
router.get('/:id', getMenuItem);
router.post('/', protect, adminOnly, createMenuItem); // admins only
router.put('/:id', protect, adminOnly, updateMenuItem);
router.delete('/:id', protect, adminOnly, deleteMenuItem);

export default router;