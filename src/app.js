require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`SERVER ĐANG CHẠY TẠI http://localhost:${PORT}`);
    });
};

startServer();


