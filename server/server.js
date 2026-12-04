// server.js: loads settings, connects to the database, then starts the server.
import 'dotenv/config'; // reads the .env file into process.env
import express from 'express';
import connectDB from './config/db.js';
import menuRoutes from './routes/menuRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json()); // lets us read JSON sent in the request body (req.body)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Blue Bay Bistro API is running' });
});

app.use('/api/menu', menuRoutes); // every URL starting with /api/menu goes to menuRoutes

await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});