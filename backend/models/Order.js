// Import Mongoose to define the Order schema and interact with the "orders" collection in MongoDB.
const mongoose = require('mongoose');

// Allowed workflow statuses in order of fulfillment; shared with orderController for validation.
const ORDER_STATUSES = ['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
// EcoBasket supports Cash on Delivery (COD) only.
const PAYMENT_METHODS = ['COD'];
// Cash is 'Pending' when an order is placed and updated to 'Paid' by an admin once cash is collected.
const PAYMENT_STATUSES = ['Pending', 'Paid'];

// Sub-schema representing one purchased line item inside an order.
// Stores a snapshot of name, image, and price at checkout time so historical orders never change
// if an admin edits product prices or deletes a product later.
const orderItemSchema = new mongoose.Schema(
  {
    // Reference back to the original Product document (used for links and stock updates).
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  // No separate MongoDB _id needed for each line item inside the embedded array.
  { _id: false }
);

// Main Order schema storing customer reference, purchased items, delivery address, COD payment info, totals, and tracking log.
const orderSchema = new mongoose.Schema(
  {
    // Human-readable unique order reference (for example, 'ECO-2026-A3F9B2').
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    // Reference to the User document who placed this order.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Array of purchased items; custom validator ensures an empty order can never be saved.
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(arr) => arr.length > 0, 'Order must contain at least one item'],
    },
    // Customer delivery address snapshot collected at CheckoutPage.
    shippingAddress: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, trim: true, default: '' },
      phone: { type: String, required: true, trim: true },
      houseNumber: { type: String, trim: true, default: '' },
      addressLine: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true, default: 'India' },
    },
    // Payment method and cash collection tracking for Cash on Delivery.
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: 'COD',
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'Pending',
      required: true,
    },
    // Server-computed item subtotal, shipping fee (0 or 49), and final total (subtotal + shippingCost).
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    shippingCost: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    // Current fulfillment stage shown in the 5-step tracker on OrderDetailPage.
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Placed',
      required: true,
    },
    // Chronological audit trail of status and payment updates displayed on OrderDetailPage.
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        updatedAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  {
    // Automatically store createdAt and updatedAt dates for each order.
    timestamps: true,
  }
);

// Export the Order model along with its enum constant arrays for reuse in controllers.
module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
