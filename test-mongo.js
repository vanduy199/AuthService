require('dotenv').config();
const mongoose = require('mongoose');

const testConnection = async () => {
    try {
        console.log('Connecting to:', process.env.MONGO_URL);
        const conn = await mongoose.connect(process.env.MONGO_URL);
        console.log('✅ Connected successfully!');
        console.log('Host:', conn.connection.host);
        console.log('Port:', conn.connection.port);
        console.log('Database:', conn.connection.name);
        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
    }
};

testConnection();
