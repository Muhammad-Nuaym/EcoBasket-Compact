/*
  Mongoose Order model for Cash on Delivery orders and tracking history.

  | Package / Module | Purpose |
  | mongoose         | Defines the Order schema and interacts with MongoDB. |
*/
const mongoose = require('mongoose');

// Allowed fulfillment, payment method, and payment status values.
const ORDER_STATUSES = ['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
const PAYMENT_METHODS = ['COD'];
const PAYMENT_STATUSES = ['Pending', 'Paid'];

// Snapshot of a purchased item so past orders do not change if products are edited later.
const orderItemSchema = new mongoose.Schema(
  {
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
  { _id: false }
);

// Main Order schema containing buyer, items, address, payment info, totals, and status history.
const orderSchema = new mongoose.Schema(
  {
    // Human-readable unique order reference (e.g., ECO-2026-A3F9B2).
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Ensure every saved order has at least one item.
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(arr) => arr.length > 0, 'Order must contain at least one item'],
    },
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
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Placed',
      required: true,
    },
    // Timeline of fulfillment and payment updates shown on the order details page.
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        updatedAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
