const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  mongoose.connection.on('connected', () => {
    console.log('MongoDB connected to', mongoose.connection.host);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  console.log('MongoDB disconnected gracefully');
};

module.exports = { connectDB, disconnectDB };
