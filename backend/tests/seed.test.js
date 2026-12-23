/*
  Tests that the seed script never deletes existing data and skips duplicates.

  | Package / Module   | Purpose |
  | node:test          | Runs unit tests using Node's built-in test runner. |
  | node:assert/strict | Checks that seeding counts match expected values. |
  | mongoose           | Temporarily replaces `connect` during the mock test. |
  | User/Product/Order | Temporarily replaced with in-memory Maps for safe testing. |
  | seedDatabase       | Function under test from `seed/seedData.js`. |
*/
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { seedDatabase, sampleProducts } = require('../seed/seedData');

describe('Non-destructive seed script', () => {
  it('inserts missing records without calling deleteMany and skips existing records on re-run', async () => {
    // Use in-memory Maps to simulate MongoDB collections without touching real data.
    const users = new Map();
    const products = new Map();
    const orders = new Map();

    // Save real Mongoose methods so they can be restored after the test.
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

    // Fail immediately if the seed script ever tries to wipe a collection.
    const failIfDeleteCalled = () => {
      throw new Error('deleteMany must never be called during safe seeding');
    };

    try {
      process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/ecobasket';
      mongoose.connect = async () => ({
        connection: { host: 'mock-atlas', name: 'ecobasket' },
      });

      User.deleteMany = failIfDeleteCalled;
      Product.deleteMany = failIfDeleteCalled;
      Order.deleteMany = failIfDeleteCalled;

      // Simulate findOne and create using the in-memory Maps.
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

      // First run should insert all demo accounts, products, and orders.
      const firstRun = await seedDatabase({ closeConnection: false });
      assert.equal(firstRun.adminCreated, true);
      assert.equal(firstRun.customerCreated, true);
      assert.equal(firstRun.productsCreated, sampleProducts.length);
      assert.equal(firstRun.ordersCreated, 2);

      // Second run should skip all existing records and create zero duplicates.
      const secondRun = await seedDatabase({ closeConnection: false });
      assert.equal(secondRun.adminCreated, false);
      assert.equal(secondRun.customerCreated, false);
      assert.equal(secondRun.productsCreated, 0);
      assert.equal(secondRun.ordersCreated, 0);
    } finally {
      // Restore original Mongoose methods and environment variables.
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
