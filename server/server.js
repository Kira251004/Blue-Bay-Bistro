// server.js: starts our Express web server.
import express from 'express';

const app = express();
const PORT = 5000;

app.use(express.json()); // lets us read JSON sent in requests (req.body)

// Our first route: GET /api/health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Blue Bay Bistro API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});