// Import Mongoose to establish and manage our connection to MongoDB (local or MongoDB Atlas cloud).
const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB using the MONGO_URI environment variable.
 * Exits the Node process with code 1 if MONGO_URI is missing or the connection fails,
 * because the API cannot serve products, users, or orders without a database.
 */
const connectDB = async () => {
  // Read the database connection string from .env and trim accidental whitespace.
  const mongoUri = process.env.MONGO_URI?.trim();

  // Fail fast with a clear error message if MONGO_URI has not been configured.
  if (!mongoUri) {
    console.error('MongoDB Connection Error: MONGO_URI environment variable is not set.');
    process.exit(1);
  }

  try {
    // Open the MongoDB connection; serverSelectionTimeoutMS limits how long Mongoose waits if the database is unreachable.
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    // Print the connected database host and database name (without exposing credentials) to confirm startup success.
    console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  } catch (error) {
    // Log the failure reason and stop the server so a broken DB connection does not go unnoticed.
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Export connectDB so both backend/server.js and backend/seed/seedData.js can reuse the same connection logic.
module.exports = connectDB;
