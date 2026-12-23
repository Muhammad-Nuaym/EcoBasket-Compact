/*
  Connects the backend to MongoDB.

  | Package / Module | Purpose |
  | mongoose         | Manages the MongoDB connection and database operations. |
*/
const mongoose = require('mongoose');

// Connect to MongoDB using MONGO_URI and exit if configuration or connection fails.
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.error('MongoDB Connection Error: MONGO_URI environment variable is not set.');
    process.exit(1);
  }

  try {
    // Open the database connection with a 10-second timeout.
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
