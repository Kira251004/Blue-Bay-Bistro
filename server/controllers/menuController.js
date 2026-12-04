// controllers/menuController.js: what happens for each /api/menu request.
import MenuItem from '../models/MenuItem.js';

// GET /api/menu  e.g. /api/menu?category=Mains&search=pasta
export async function getMenu(req, res) {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.dietary) filter.dietary = req.query.dietary;
  if (req.query.search) {
    const safe = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // escape special characters
    filter.name = { $regex: safe, $options: 'i' }; // 'i' = ignore upper/lower case
  }
  const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
  res.json(items);
}

// GET /api/menu/:id
export async function getMenuItem(req, res) {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Menu item not found' });
  res.json(item);
}

// POST /api/menu
export async function createMenuItem(req, res) {
  const item = await MenuItem.create(req.body); // the model checks the rules
  res.status(201).json(item);
}

// PUT /api/menu/:id
export async function updateMenuItem(req, res) {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Menu item not found' });
  Object.assign(item, req.body); // copy the new values onto the item
  await item.save(); // save() runs the model's validation again
  res.json(item);
}

// DELETE /api/menu/:id
export async function deleteMenuItem(req, res) {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Menu item not found' });
  res.json({ message: `${item.name} deleted` });
}