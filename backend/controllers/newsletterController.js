// Import the Subscriber Mongoose model to read and save newsletter email addresses in MongoDB.
const Subscriber = require('../models/Subscriber');

/**
 * @desc    Subscribe an email address to the EcoBasket sustainability newsletter
 * @route   POST /api/newsletter
 * @access  Public (called by the newsletter form at the bottom of HomePage.jsx)
 */
const subscribeNewsletter = async (req, res, next) => {
  try {
    // Extract the submitted email address from the JSON request body.
    const { email } = req.body;

    // Return 400 Bad Request if the input is missing or only spaces.
    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email address.',
      });
    }

    // Normalize the email so 'User@Test.com' and 'user@test.com' are treated as the same subscriber.
    const normalizedEmail = email.toLowerCase().trim();
    // Check if this email already exists in the subscribers collection.
    const existing = await Subscriber.findOne({ email: normalizedEmail });

    // If already subscribed, respond gracefully with 200 OK instead of showing a duplicate-key error.
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'You are already subscribed to EcoBasket updates.',
      });
    }

    // Insert the new subscriber document into MongoDB (Subscriber schema also validates email format).
    await Subscriber.create({ email: normalizedEmail });

    // Return 201 Created confirming the new subscription.
    return res.status(201).json({
      success: true,
      message: 'Thank you for subscribing to the EcoBasket newsletter!',
    });
  } catch (error) {
    // Forward schema validation errors (such as invalid email format) to errorMiddleware.js.
    next(error);
  }
};

// Export handler for backend/routes/newsletterRoutes.js.
module.exports = { subscribeNewsletter };
