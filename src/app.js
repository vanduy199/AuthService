require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));

app.use('/api/auth', authRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Not found' }));

if (require.main === module) {
  connectDB()
    .then(() => {
      const port = process.env.PORT || 3000;
      app.listen(port, () => console.log(`Auth service running on port ${port}`));
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
