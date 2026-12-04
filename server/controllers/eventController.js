// controllers/eventController.js: special events in our event room (one event per day).
import Event from '../models/Event.js';
import MenuItem from '../models/MenuItem.js';
import { isOwnerOrAdmin } from '../middleware/auth.js';
import { checkDateAndTime } from '../utils/bookingRules.js';

// Returns an error message or null
async function checkEvent({ date, time, menuSelection = [], ignoreId }) {
  const problem = checkDateAndTime(date, time);
  if (problem) return problem;

  // Only ONE event can use the event room per day
  const filter = { date, status: { $ne: 'Cancelled' } };
  if (ignoreId) filter._id = { $ne: ignoreId }; // don't clash with the event being edited
  const roomTaken = await Event.findOne(filter);
  if (roomTaken) return 'The event room is already booked that day. Please pick another date.';

  // Every chosen dish must exist and be available
  const dishes = await MenuItem.find({ _id: { $in: menuSelection }, available: true });
  if (dishes.length !== menuSelection.length) return 'Some selected dishes are not available';
  return null;
}

async function findMyEvent(req) {
  const event = await Event.findById(req.params.id);
  if (!event) return { status: 404, error: 'Event not found' };
  if (!isOwnerOrAdmin(req.user, event.customer)) return { status: 403, error: 'This is not your event' };
  return { event };
}

// POST /api/events  (logged in)
export async function createEvent(req, res) {
  const { eventType, date, time, guests, requirements, menuSelection = [] } = req.body;
  const problem = await checkEvent({ date, time, menuSelection });
  if (problem) return res.status(400).json({ message: problem });

  const event = await Event.create({ customer: req.user._id, eventType, date, time, guests, requirements, menuSelection });
  res.status(201).json({ message: 'Event request received! We will confirm it soon.', event });
}

// GET /api/events  (logged in): admins see all, customers their own
export async function getEvents(req, res) {
  const filter = req.user.role === 'admin' ? {} : { customer: req.user._id };
  const events = await Event.find(filter)
    .populate('customer', 'name email')
    .populate('menuSelection', 'name price')
    .sort({ date: 1 });
  res.json(events);
}

// GET /api/events/:id  (owner or admin)
export async function getEvent(req, res) {
  const { event, error, status } = await findMyEvent(req);
  if (error) return res.status(status).json({ message: error });
  res.json(event);
}

// PUT /api/events/:id  (owner or admin)
export async function updateEvent(req, res) {
  const { event, error, status } = await findMyEvent(req);
  if (error) return res.status(status).json({ message: error });
  if (event.status === 'Cancelled') return res.status(400).json({ message: 'This event is cancelled' });

  const date = req.body.date || event.date;
  const time = req.body.time || event.time;
  const menuSelection = req.body.menuSelection || event.menuSelection;
  const problem = await checkEvent({ date, time, menuSelection, ignoreId: event._id });
  if (problem) return res.status(400).json({ message: problem });

  event.date = date;
  event.time = time;
  event.menuSelection = menuSelection;
  if (req.body.eventType !== undefined) event.eventType = req.body.eventType;
  if (req.body.guests !== undefined) event.guests = req.body.guests;
  if (req.body.requirements !== undefined) event.requirements = req.body.requirements;
  event.status = 'Pending';
  await event.save();
  res.json(event);
}

// PATCH /api/events/:id/cancel  (owner or admin)
export async function cancelEvent(req, res) {
  const { event, error, status } = await findMyEvent(req);
  if (error) return res.status(status).json({ message: error });
  event.status = 'Cancelled';
  await event.save();
  res.json(event);
}

// PATCH /api/events/:id/status  (admin): Approved or Cancelled
export async function updateEventStatus(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  event.status = req.body.status;
  await event.save();
  res.json(event);
}