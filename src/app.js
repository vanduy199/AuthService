require('dotenv').config();
const express = require('express');
const { connectDB, disconnectDB } = require('./config/db');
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
      const server = app.listen(port, () =>
        console.log(`Auth service running on port ${port}`)
      );

      const shutdown = async (signal) => {
        console.log(`${signal} received. Shutting down gracefully…`);
        server.close(async () => {
          await disconnectDB();
          process.exit(0);
        });
      };

      process.on('SIGINT', () => shutdown('SIGINT'));
      process.on('SIGTERM', () => shutdown('SIGTERM'));
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
