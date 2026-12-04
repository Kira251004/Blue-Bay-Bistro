// routes/orderRoutes.js: you must be logged in for every order route
import { Router } from 'express';
import { createOrder, getOrders, getOrder, updateOrder, updateOrderStatus, cancelOrder } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createOrder);
router.get('/', protect, getOrders);
router.get('/:id', protect, getOrder);
router.put('/:id', protect, updateOrder);
router.patch('/:id/status', protect, adminOnly, updateOrderStatus);
router.patch('/:id/cancel', protect, cancelOrder);

export default router;