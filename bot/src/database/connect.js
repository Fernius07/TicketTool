const mongoose = require('mongoose');

async function connect() {
    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI not found in .env");
        return;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB!");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
}

module.exports = connect;
