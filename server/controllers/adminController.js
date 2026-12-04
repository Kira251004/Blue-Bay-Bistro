// controllers/adminController.js: numbers for the admin dashboard.
import User from '../models/User.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import Reservation from '../models/Reservation.js';
import Event from '../models/Event.js';

// GET /api/admin/stats  (admin)
export async function getStats(req, res) {
  const orders = await Order.find({ status: { $ne: 'Cancelled' } });

  // Orders per day, e.g. { "2026-12-01": 3 }
  const ordersPerDay = {};
  // How many of each dish were sold, e.g. { "Chicken Alfredo": 5 }
  const sold = {};
  orders.forEach((order) => {
    const day = order.createdAt.toLocaleDateString('en-CA');
    ordersPerDay[day] = (ordersPerDay[day] || 0) + 1;
    order.items.forEach((item) => {
      sold[item.name] = (sold[item.name] || 0) + item.qty;
    });
  });
  const popularItems = Object.entries(sold)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, quantity]) => ({ name, quantity }));

  res.json({
    customers: await User.countDocuments({ role: 'customer' }),
    menuItems: await MenuItem.countDocuments(),
    totalOrders: orders.length,
    revenue: Math.round(orders.reduce((sum, o) => sum + o.total, 0) * 100) / 100,
    pendingOrders: await Order.countDocuments({ status: 'Pending' }),
    pendingReservations: await Reservation.countDocuments({ status: 'Pending' }),
    pendingEvents: await Event.countDocuments({ status: 'Pending' }),
    ordersPerDay,
    popularItems,
  });
}