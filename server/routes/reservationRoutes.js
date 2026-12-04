// routes/reservationRoutes.js
import { Router } from 'express';
import {
  createReservation, getReservations, getReservation, updateReservation, cancelReservation, updateReservationStatus,
} from '../controllers/reservationController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createReservation);
router.get('/', protect, getReservations);
router.get('/:id', protect, getReservation);
router.put('/:id', protect, updateReservation);
router.patch('/:id/cancel', protect, cancelReservation);
router.patch('/:id/status', protect, adminOnly, updateReservationStatus);

export default router;