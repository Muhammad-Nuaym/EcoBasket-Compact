// Import Mongoose to define the Subscriber schema for the "subscribers" collection in MongoDB.
const mongoose = require('mongoose');

// Schema storing email addresses submitted from the Homepage newsletter form.
const subscriberSchema = new mongoose.Schema(
  {
    // Unique, lowercase, trimmed email address validated against a simple email pattern.
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
  },
  {
    // Record when each subscriber signed up.
    timestamps: true,
  }
);

// Export the Subscriber model for use in newsletterController.js and seedData.js.
module.exports = mongoose.model('Subscriber', subscriberSchema);
