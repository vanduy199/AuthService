const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const MONGODB_URL = process.env.MONGO_URL;
        if (!MONGODB_URL) {
            throw new Error('Thiếu biến môi trường MONGO_URL trong file .env');
        }
        const conn = await mongoose.connect(MONGODB_URL);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch(error) {
        console.error(`Fail to connect with MONGODB: ${error.message}`);
        process.exit(1);
    }
};

mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB đã bị ngắt kết nối');
});

mongoose.connection.on('reconnected', () => {
    console.info('MongoDB đã kết nối lại thành công');
});

module.exports = connectDB;