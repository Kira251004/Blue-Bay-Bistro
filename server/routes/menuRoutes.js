// routes/menuRoutes.js: which URL runs which controller function.
import { Router } from 'express';
import { getMenu, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menuController.js';

const router = Router();

router.get('/', getMenu);
router.get('/:id', getMenuItem);
router.post('/', createMenuItem);
router.put('/:id', updateMenuItem);
router.delete('/:id', deleteMenuItem);

export default router;