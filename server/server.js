// server.js: the starting point. Loads settings, connects to the database,
// plugs in all the routes, then starts the server.
import 'dotenv/config'; // reads the .env file into process.env
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import menuRoutes from './routes/menuRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Middleware: runs on EVERY request ----------
app.use(cors()); // allow the React app (another port) to call this API
app.use(express.json()); // read JSON bodies into req.body
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {}; // no body sent? use an empty object
  next();
});

// ---------- Routes ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Blue Bay Bistro API is running' });
});
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);

// ---------- Errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB first, then start listening
await connectDB();
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});