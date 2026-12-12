// Import Express and create a Router for newsletter signup (mounted at /api/newsletter in server.js).
const express = require('express');
const router = express.Router();
// Import the newsletter subscription controller handler.
const { subscribeNewsletter } = require('../controllers/newsletterController');

// Public POST route allowing any site visitor to subscribe their email address without logging in.
router.post('/', subscribeNewsletter);

// Export the router so backend/server.js can mount it under /api/newsletter.
module.exports = router;
