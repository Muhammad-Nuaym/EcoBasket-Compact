// Import Mongoose to define the User schema and interact with the "users" collection in MongoDB.
const mongoose = require('mongoose');
// Import bcryptjs to securely hash passwords before saving and verify passwords during login.
const bcrypt = require('bcryptjs');

// Sub-schema for one item inside a user's persistent shopping cart.
// Storing only the Product ObjectId (reference) and quantity avoids duplicating product details like price/name,
// which can later be loaded dynamically via Mongoose `.populate('cart.product')`.
const cartItemSchema = new mongoose.Schema(
  {
    // Reference to the Product document in the "products" collection.
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    // Number of units of this product in the user's cart (must be at least 1).
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
  },
  // Disable automatic _id generation on each cart subdocument because `product` already identifies each entry.
  { _id: false }
);

// Main User schema defining account identity, password security, role-based access, and saved cart.
const userSchema = new mongoose.Schema(
  {
    // Customer or administrator full name.
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    // Login email address; `unique: true` creates a MongoDB unique index to prevent duplicate accounts.
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    // Hashed password stored in MongoDB; `select: false` hides it from normal queries unless `.select('+password')` is used.
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    // Authorization role controlling whether the user has customer access or admin dashboard privileges.
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    // Array of cart items persisted in MongoDB for signed-in users across devices/sessions.
    cart: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    // Automatically add `createdAt` and `updatedAt` timestamps to every user document.
    timestamps: true,
  }
);

// Mongoose pre-save hook: runs automatically before `user.save()` or `User.create()` writes to MongoDB.
// Only hashes the password if it was newly created or modified (so updating `user.cart` does not re-hash an existing hash).
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  // Generate a random cryptographic salt (cost factor 10) and hash the plain-text password.
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Instance method called during login (`authController.loginUser`) to compare
 * the plain-text password typed by the user against the stored bcrypt hash.
 * Returns a Promise resolving to true if they match, or false otherwise.
 */
userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Compile and export the User model linked to MongoDB's "users" collection.
module.exports = mongoose.model('User', userSchema);
