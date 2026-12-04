// controllers/reservationController.js: table bookings with double-booking protection.
import Reservation from '../models/Reservation.js';
import { isOwnerOrAdmin } from '../middleware/auth.js';
import { checkDateAndTime, TABLES } from '../utils/bookingRules.js';

// Runs every rule. Returns { error } or { tableNumber }.
// ignoreId = the reservation being edited (so it doesn't clash with itself)
async function checkBooking({ date, time, customerId, ignoreId }) {
  const problem = checkDateAndTime(date, time); // past date, Monday, wrong time
  if (problem) return { error: problem };

  // All active bookings at the same date and time (not counting the one being edited)
  const filter = { date, time, status: { $ne: 'Cancelled' } };
  if (ignoreId) filter._id = { $ne: ignoreId };
  const sameSlot = await Reservation.find(filter);

  // Double booking 1: the same customer can't book the same time twice
  if (sameSlot.some((r) => String(r.customer) === String(customerId))) {
    return { error: 'You already have a reservation at that time' };
  }
  // Double booking 2: give the first table number that is still free
  const taken = sameSlot.map((r) => r.tableNumber);
  for (let table = 1; table <= TABLES; table++) {
    if (!taken.includes(table)) return { tableNumber: table };
  }
  return { error: 'Sorry, all tables are booked at that time. Please pick another time.' };
}

async function findMyReservation(req) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return { status: 404, error: 'Reservation not found' };
  if (!isOwnerOrAdmin(req.user, reservation.customer)) return { status: 403, error: 'This is not your reservation' };
  return { reservation };
}

// POST /api/reservations  (logged in)
export async function createReservation(req, res) {
  const { date, time, guests, reservationType, notes } = req.body;
  const { error, tableNumber } = await checkBooking({ date, time, customerId: req.user._id });
  if (error) return res.status(400).json({ message: error });

  const reservation = await Reservation.create({
    customer: req.user._id, date, time, guests, reservationType, notes, tableNumber,
  });
  res.status(201).json({ message: `Booked! Table ${tableNumber} on ${date} at ${time}`, reservation });
}

// GET /api/reservations  (logged in): admins see all, customers their own
export async function getReservations(req, res) {
  const filter = req.user.role === 'admin' ? {} : { customer: req.user._id };
  const reservations = await Reservation.find(filter).populate('customer', 'name email').sort({ date: 1, time: 1 });
  res.json(reservations);
}

// GET /api/reservations/:id  (owner or admin)
export async function getReservation(req, res) {
  const { reservation, error, status } = await findMyReservation(req);
  if (error) return res.status(status).json({ message: error });
  res.json(reservation);
}

// PUT /api/reservations/:id  (owner or admin): change date, time, guests, type or notes
export async function updateReservation(req, res) {
  const { reservation, error, status } = await findMyReservation(req);
  if (error) return res.status(status).json({ message: error });
  if (reservation.status === 'Cancelled') return res.status(400).json({ message: 'This reservation is cancelled' });

  const date = req.body.date || reservation.date;
  const time = req.body.time || reservation.time;
  const check = await checkBooking({ date, time, customerId: reservation.customer, ignoreId: reservation._id });
  if (check.error) return res.status(400).json({ message: check.error });

  reservation.date = date;
  reservation.time = time;
  reservation.tableNumber = check.tableNumber;
  if (req.body.guests !== undefined) reservation.guests = req.body.guests;
  if (req.body.reservationType !== undefined) reservation.reservationType = req.body.reservationType;
  if (req.body.notes !== undefined) reservation.notes = req.body.notes;
  reservation.status = 'Pending'; // changed bookings need to be confirmed again
  await reservation.save();
  res.json(reservation);
}

// PATCH /api/reservations/:id/cancel  (owner or admin)
export async function cancelReservation(req, res) {
  const { reservation, error, status } = await findMyReservation(req);
  if (error) return res.status(status).json({ message: error });
  reservation.status = 'Cancelled';
  await reservation.save();
  res.json(reservation);
}

// PATCH /api/reservations/:id/status  (admin): Confirmed or Cancelled
export async function updateReservationStatus(req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
  reservation.status = req.body.status;
  await reservation.save();
  res.json(reservation);
}