const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// 1. Load environment variables from .env file
dotenv.config();

// 2. Initialize the Express application
const app = express();

// 3. Middleware setup
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Allow server to accept JSON data in requests

// 4. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(' MongoDB Connected Successfully'))
  .catch((err) => console.error(' MongoDB Connection Error:', err));

// --- API ROUTES WILL GO HERE LATER ---
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// 5. Serve your existing Frontend (HTML/CSS/JS)
// This tells Express to make the 'frontend' folder publicly accessible
app.use(express.static(path.join(__dirname, 'frontend')));

// If a user hits the root route '/', serve the index.html file
// Catch-all fallback to serve index.html (Compatible with Express v5)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// 6. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server is running on http://localhost:${PORT}`);
});