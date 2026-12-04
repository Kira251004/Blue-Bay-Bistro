// controllers/orderController.js: customers order food, admins update the status.
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { isOwnerOrAdmin } from '../middleware/auth.js';

const DELIVERY_FEE = 5;

// Checks the items the customer sent and builds the order lines + total.
// items looks like: [{ "menuItem": "<dish id>", "qty": 2 }, ...]
// Returns { error } or { lines, total }
async function buildOrderItems(items, orderType) {
  if (!Array.isArray(items) || items.length === 0) return { error: 'Your order needs at least one item' };

  const lines = [];
  for (const { menuItem, qty } of items) {
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) return { error: 'Each quantity must be a whole number from 1 to 20' };
    const dish = await MenuItem.findById(menuItem);
    if (!dish) return { error: 'One of the items is not on the menu' };
    if (!dish.available) return { error: `Sorry, ${dish.name} is sold out` };
    lines.push({ menuItem: dish._id, name: dish.name, price: dish.price, qty });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const total = subtotal + (orderType === 'Delivery' ? DELIVERY_FEE : 0);
  return { lines, total: Math.round(total * 100) / 100 };
}

// Finds an order and checks the caller may use it. Returns { error, status } or { order }
async function findMyOrder(req) {
  const order = await Order.findById(req.params.id);
  if (!order) return { status: 404, error: 'Order not found' };
  if (!isOwnerOrAdmin(req.user, order.customer)) return { status: 403, error: 'This is not your order' };
  return { order };
}

// POST /api/orders  (logged in)
export async function createOrder(req, res) {
  const { items, orderType, address } = req.body;
  if (orderType === 'Delivery' && !address) {
    return res.status(400).json({ message: 'Delivery orders need an address' });
  }
  const { error, lines, total } = await buildOrderItems(items, orderType);
  if (error) return res.status(400).json({ message: error });

  const order = await Order.create({ customer: req.user._id, items: lines, orderType, address, total });
  res.status(201).json(order);
}

// GET /api/orders  (logged in): admins see ALL orders, customers only their own
export async function getOrders(req, res) {
  const filter = req.user.role === 'admin' ? {} : { customer: req.user._id };
  const orders = await Order.find(filter).populate('customer', 'name email').sort({ createdAt: -1 });
  res.json(orders);
}

// GET /api/orders/:id  (owner or admin)
export async function getOrder(req, res) {
  const { order, error, status } = await findMyOrder(req);
  if (error) return res.status(status).json({ message: error });
  res.json(order);
}

// PUT /api/orders/:id  (owner): add/remove items or change quantities, only while Pending
export async function updateOrder(req, res) {
  const { order, error, status } = await findMyOrder(req);
  if (error) return res.status(status).json({ message: error });
  if (order.status !== 'Pending') {
    return res.status(400).json({ message: 'This order is already being prepared and cannot be changed' });
  }

  const orderType = req.body.orderType || order.orderType;
  const address = req.body.address ?? order.address;
  if (orderType === 'Delivery' && !address) {
    return res.status(400).json({ message: 'Delivery orders need an address' });
  }
  // The customer sends the FULL new list of items (with the changes)
  const built = await buildOrderItems(req.body.items, orderType);
  if (built.error) return res.status(400).json({ message: built.error });

  order.items = built.lines;
  order.total = built.total;
  order.orderType = orderType;
  order.address = address;
  await order.save();
  res.json(order);
}

// PATCH /api/orders/:id/status  (admin): Pending -> Preparing -> Ready -> Delivered
export async function updateOrderStatus(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = req.body.status; // the model only allows the 5 valid statuses
  await order.save();
  res.json(order);
}

// PATCH /api/orders/:id/cancel  (owner): only while Pending
export async function cancelOrder(req, res) {
  const { order, error, status } = await findMyOrder(req);
  if (error) return res.status(status).json({ message: error });
  if (order.status !== 'Pending') {
    return res.status(400).json({ message: 'Only pending orders can be cancelled' });
  }
  order.status = 'Cancelled';
  await order.save();
  res.json(order);
}