// seed.js: fills the database with starting data (users + menu).
// Run with:  npm run seed      (it deletes the old data first!)
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import MenuItem from './models/MenuItem.js';
import Order from './models/Order.js';
import Reservation from './models/Reservation.js';
import Event from './models/Event.js';

const menuItems = [
  // Starters
  { name: 'Garden Salad', category: 'Starters', price: 9.99, emoji: '🥗', description: 'Fresh greens, tomato and cucumber with lemon dressing.', ingredients: ['lettuce', 'tomato', 'cucumber', 'lemon'], dietary: ['vegetarian', 'vegan', 'gluten-free'], available: true, isSpecial: false },
  { name: 'Garlic Bread', category: 'Starters', price: 6.99, emoji: '🥖', description: 'Toasted bread with garlic butter and herbs.', ingredients: ['bread', 'butter', 'garlic', 'parsley'], dietary: ['vegetarian'], available: true, isSpecial: false },
  { name: 'Chicken Wings', category: 'Starters', price: 12.99, emoji: '🍗', description: 'Crispy wings tossed in our house hot sauce.', ingredients: ['chicken wings', 'hot sauce', 'celery'], dietary: ['gluten-free'], available: true, isSpecial: false },

  // Mains
  { name: 'Chicken Alfredo', category: 'Mains', price: 18.99, emoji: '🍝', description: 'Fettuccine in a creamy parmesan sauce with grilled chicken.', ingredients: ['fettuccine', 'chicken', 'cream', 'parmesan'], dietary: [], available: true, isSpecial: true },
  { name: 'Vegetable Pasta', category: 'Mains', price: 15.99, emoji: '🥦', description: 'Penne with roasted vegetables in tomato sauce.', ingredients: ['penne', 'zucchini', 'peppers', 'tomato sauce'], dietary: ['vegetarian'], available: true, isSpecial: false },
  { name: 'Margherita Pizza', category: 'Mains', price: 16.49, emoji: '🍕', description: 'Stone-baked pizza with tomato, mozzarella and basil.', ingredients: ['pizza dough', 'tomato', 'mozzarella', 'basil'], dietary: ['vegetarian'], available: true, isSpecial: false },
  { name: 'Gluten-Free Pasta', category: 'Mains', price: 17.49, emoji: '🌿', description: 'Gluten-free penne with pesto and cherry tomatoes.', ingredients: ['gluten-free penne', 'pesto', 'cherry tomatoes'], dietary: ['vegetarian', 'gluten-free'], available: true, isSpecial: false },

  // Desserts
  { name: 'Chocolate Lava Cake', category: 'Desserts', price: 8.99, emoji: '🍫', description: 'Warm chocolate cake with a molten centre.', ingredients: ['chocolate', 'butter', 'eggs', 'flour'], dietary: ['vegetarian'], available: true, isSpecial: false },
  { name: 'Cheesecake', category: 'Desserts', price: 7.99, emoji: '🍰', description: 'Creamy New York cheesecake with berry sauce.', ingredients: ['cream cheese', 'biscuit', 'berries'], dietary: ['vegetarian'], available: true, isSpecial: false },
  { name: 'Mango Sorbet', category: 'Desserts', price: 6.49, emoji: '🍨', description: 'Dairy-free sorbet made with ripe mangoes.', ingredients: ['mango', 'sugar', 'lime'], dietary: ['vegan', 'gluten-free'], available: true, isSpecial: false },

  // Beverages
  { name: 'Fresh Lemonade', category: 'Beverages', price: 4.49, emoji: '🍋', description: 'House-made lemonade with mint.', ingredients: ['lemon', 'sugar', 'mint'], dietary: ['vegan'], available: true, isSpecial: false },
  { name: 'Iced Coffee', category: 'Beverages', price: 4.99, emoji: '☕', description: 'Cold brew coffee over ice.', ingredients: ['coffee', 'ice', 'milk'], dietary: ['vegetarian'], available: false, isSpecial: false },
];

await connectDB();

// Start clean
await Promise.all([
  User.deleteMany(), MenuItem.deleteMany(), Order.deleteMany(), Reservation.deleteMany(), Event.deleteMany(),
]);

// create() runs the password-hashing step for each user
await User.create([
  { name: 'Admin', email: 'admin@srms.com', password: 'admin123', role: 'admin' },
  { name: 'Alex', email: 'alex@srms.com', password: 'alex123', role: 'customer', address: '12 Maple Ave' },
]);
await MenuItem.insertMany(menuItems);

console.log('Seed done: 2 users and ' + menuItems.length + ' menu items');
console.log('Admin: admin@srms.com / admin123   Customer: alex@srms.com / alex123');
await mongoose.disconnect();