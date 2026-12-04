// routes/eventRoutes.js
import { Router } from 'express';
import { createEvent, getEvents, getEvent, updateEvent, cancelEvent, updateEventStatus } from '../controllers/eventController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createEvent);
router.get('/', protect, getEvents);
router.get('/:id', protect, getEvent);
router.put('/:id', protect, updateEvent);
router.patch('/:id/cancel', protect, cancelEvent);
router.patch('/:id/status', protect, adminOnly, updateEventStatus);

export default router;