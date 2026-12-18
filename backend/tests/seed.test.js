// Import Node's built-in test runner and strict assertions.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
// Import Mongoose and the three core models so we can temporarily replace their DB methods with in-memory mocks.
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
// Import seedDatabase() and sampleProducts from backend/seed/seedData.js.
const { seedDatabase, sampleProducts } = require('../seed/seedData');

// Test suite verifying that running `npm run seed` never deletes existing data and skips duplicates on re-run.
describe('Non-destructive seed script', () => {
  it('inserts missing records without calling deleteMany and skips existing records on re-run', async () => {
    // In-memory Maps simulating MongoDB collections during this isolated unit test.
    const users = new Map();
    const products = new Map();
    const orders = new Map();

    // Save references to the real Mongoose methods so the `finally` block restores them afterward.
    const originals = {
      connect: mongoose.connect,
      userFindOne: User.findOne,
      userCreate: User.create,
      userDeleteMany: User.deleteMany,
      productFindOne: Product.findOne,
      productCreate: Product.create,
      productDeleteMany: Product.deleteMany,
      orderFindOne: Order.findOne,
      orderCreate: Order.create,
      orderDeleteMany: Order.deleteMany,
    };

    const originalMongoUri = process.env.MONGO_URI;

    // Helper that fails the test immediately if seedDatabase() ever attempts to wipe a collection.
    const failIfDeleteCalled = () => {
      throw new Error('deleteMany must never be called during safe seeding');
    };

    try {
      process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/ecobasket';
      // Mock mongoose.connect so the test runs fast without touching a real MongoDB server.
      mongoose.connect = async () => ({
        connection: { host: 'mock-atlas', name: 'ecobasket' },
      });

      // Guard every model's deleteMany method.
      User.deleteMany = failIfDeleteCalled;
      Product.deleteMany = failIfDeleteCalled;
      Order.deleteMany = failIfDeleteCalled;

      // Mock findOne and create for User, Product, and Order using the in-memory Maps.
      User.findOne = async ({ email }) => users.get(email) || null;
      User.create = async (doc) => {
        const record = { _id: `user-${users.size + 1}`, ...doc };
        users.set(doc.email.toLowerCase(), record);
        return record;
      };

      Product.findOne = async ({ name }) => products.get(name) || null;
      Product.create = async (doc) => {
        const record = { _id: `prod-${products.size + 1}`, ...doc };
        products.set(doc.name, record);
        return record;
      };

      Order.findOne = async ({ orderId }) => orders.get(orderId) || null;
      Order.create = async (doc) => {
        const record = { _id: `order-${orders.size + 1}`, ...doc };
        orders.set(doc.orderId, record);
        return record;
      };

      // First run against an empty store should create all demo records.
      const firstRun = await seedDatabase({ closeConnection: false });
      assert.equal(firstRun.adminCreated, true);
      assert.equal(firstRun.customerCreated, true);
      assert.equal(firstRun.productsCreated, sampleProducts.length);
      assert.equal(firstRun.ordersCreated, 2);

      // Second run against the populated store should create 0 duplicate records.
      const secondRun = await seedDatabase({ closeConnection: false });
      assert.equal(secondRun.adminCreated, false);
      assert.equal(secondRun.customerCreated, false);
      assert.equal(secondRun.productsCreated, 0);
      assert.equal(secondRun.ordersCreated, 0);
    } finally {
      // Restore all original Mongoose methods and environment variables regardless of test outcome.
      process.env.MONGO_URI = originalMongoUri;
      mongoose.connect = originals.connect;
      User.findOne = originals.userFindOne;
      User.create = originals.userCreate;
      User.deleteMany = originals.userDeleteMany;
      Product.findOne = originals.productFindOne;
      Product.create = originals.productCreate;
      Product.deleteMany = originals.productDeleteMany;
      Order.findOne = originals.orderFindOne;
      Order.create = originals.orderCreate;
      Order.deleteMany = originals.orderDeleteMany;
    }
  });
});
