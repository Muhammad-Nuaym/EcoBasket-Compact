// Import Node's path module to locate backend/.env reliably regardless of where `node` is launched from.
const path = require('path');
// Import dotenv to load MONGO_URI and other settings from backend/.env.
const dotenv = require('dotenv');
// Import Mongoose so we can close the database connection cleanly after CLI seeding finishes.
const mongoose = require('mongoose');
// Import our shared MongoDB connection helper and all four database models.
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Subscriber = require('../models/Subscriber');

// Load backend/.env only for variables not already set in the environment.
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// 16 sample sustainable products (2 per category across all 8 categories) inserted if missing.
const sampleProducts = [
  {
    name: 'Bamboo Charcoal Toothbrush Set (4-Pack)',
    description:
      'Ergonomically crafted from sustainably harvested Moso bamboo with BPA-free charcoal-infused bristles. Designed to replace conventional plastic toothbrushes with a naturally water-resistant handle.',
    price: 249,
    category: 'Personal Care',
    image: '/images/bamboo-toothbrush.jpg',
    stock: 48,
    rating: 4.8,
    numReviews: 124,
    featured: true,
    ecoBadge: 'Plastic-Free',
    material: 'FSC-Harvested Moso Bamboo',
    reusability: '3-month use per brush; compostable handle',
    packagingType: '100% Recycled Kraft Paper Box',
    sustainabilityCharacteristics: [
      'Biodegradable bamboo handle',
      'Zero plastic outer packaging',
      'Fast-growing renewable grass',
    ],
    materialScore: 26,
    reusabilityScore: 18,
    packagingScore: 20,
    lifecycleScore: 18,
  },
  {
    name: 'Refillable Botanical Hand Wash Kit',
    description:
      'A frosted reusable glass dispenser paired with three dissolving botanical soap tablets. Eliminates single-use plastic pump bottles and cuts shipping water weight by over 80%.',
    price: 399,
    category: 'Personal Care',
    image: '/images/hand-wash-kit.jpg',
    stock: 32,
    rating: 4.7,
    numReviews: 68,
    featured: false,
    ecoBadge: 'Refillable',
    material: 'Recycled Frosted Glass & Plant Surfactants',
    reusability: 'Infinite bottle refills (5+ years)',
    packagingType: 'Compostable Cellulose Sachets & Cardboard',
    sustainabilityCharacteristics: [
      'Concentrated waterless refills',
      'Reusable glass dispenser',
      'Low transport emissions',
    ],
    materialScore: 25,
    reusabilityScore: 28,
    packagingScore: 18,
    lifecycleScore: 17,
  },
  {
    name: 'Insulated Recycled Steel Water Bottle (750ml)',
    description:
      'Double-wall vacuum insulated bottle made from 90% post-consumer recycled 18/8 stainless steel with a natural bamboo cap. Keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 699,
    category: 'Reusable Drinkware',
    image: '/images/steel-bottle.jpg',
    stock: 40,
    rating: 4.9,
    numReviews: 215,
    featured: true,
    ecoBadge: 'Recycled Steel',
    material: '90% Post-Consumer Recycled Stainless Steel',
    reusability: 'Multi-year daily reusable (10+ years)',
    packagingType: 'Minimal Unbleached Cardboard Sleeve',
    sustainabilityCharacteristics: [
      'Replaces 1,000+ disposable bottles',
      'BPA-free & rust-resistant',
      'Recyclable at end of life',
    ],
    materialScore: 27,
    reusabilityScore: 30,
    packagingScore: 18,
    lifecycleScore: 18,
  },
  {
    name: 'Borosilicate Glass Coffee Tumbler (400ml)',
    description:
      'Lightweight thermal borosilicate glass travel cup featuring a protective natural cork grip sleeve and leak-resistant bamboo lid for daily cafe runs.',
    price: 499,
    category: 'Reusable Drinkware',
    image: '/images/glass-tumbler.jpg',
    stock: 25,
    rating: 4.6,
    numReviews: 89,
    featured: false,
    ecoBadge: 'Zero Waste',
    material: 'Borosilicate Glass, Natural Cork & Bamboo',
    reusability: 'Multi-year reusable travel cup',
    packagingType: 'Recycled Molded Pulp Box',
    sustainabilityCharacteristics: [
      'Natural bark-harvested cork sleeve',
      'Taste-neutral reusable glass',
      'Plastic-free shipping box',
    ],
    materialScore: 24,
    reusabilityScore: 27,
    packagingScore: 18,
    lifecycleScore: 16,
  },
  {
    name: 'Heavyweight Organic Cotton Canvas Tote',
    description:
      'Spacious 14oz unbleached organic cotton canvas tote with reinforced shoulder straps and an interior pocket. Built for groceries, textbooks, and weekend markets.',
    price: 299,
    category: 'Bags & Accessories',
    image: '/images/cotton-tote.jpg',
    stock: 60,
    rating: 4.8,
    numReviews: 142,
    featured: true,
    ecoBadge: '100% Organic',
    material: 'Unbleached Organic Cotton Canvas',
    reusability: '500+ grocery & daily carry trips',
    packagingType: 'Twine-Tied Recycled Paper Belly Band',
    sustainabilityCharacteristics: [
      'Undyed raw cotton saves water',
      'Machine washable & repairable',
      'Replaces single-use carrier bags',
    ],
    materialScore: 28,
    reusabilityScore: 28,
    packagingScore: 19,
    lifecycleScore: 17,
  },
  {
    name: 'Organic Mesh Produce Bags (Set of 5)',
    description:
      'Breathable organic cotton mesh bags with tare-weight tags and drawstring closures. Perfect for plastic-free fruit, vegetable, and bulk grain shopping.',
    price: 249,
    category: 'Bags & Accessories',
    image: '/images/produce-bags.jpg',
    stock: 52,
    rating: 4.7,
    numReviews: 94,
    featured: false,
    ecoBadge: 'Plastic-Free',
    material: '100% Organic Cotton Mesh',
    reusability: 'Hundreds of wash-and-reuse cycles',
    packagingType: 'Recycled Cotton Drawstring Pouch',
    sustainabilityCharacteristics: [
      'Eliminates thin plastic produce bags',
      'Washable & biodegradable fiber',
      'Color-coded tare weight labels',
    ],
    materialScore: 27,
    reusabilityScore: 27,
    packagingScore: 20,
    lifecycleScore: 17,
  },
  {
    name: 'Organic Cotton Minimalist Everyday Tee',
    description:
      'Breathable 190gsm combed organic cotton t-shirt dyed with low-impact botanical pigments. Designed with timeless tailoring for year-round wardrobe longevity.',
    price: 799,
    category: 'Sustainable Clothing',
    image: '/images/organic-tee.jpg',
    stock: 28,
    rating: 4.6,
    numReviews: 77,
    featured: true,
    ecoBadge: 'Low-Impact Dye',
    material: '100% Organic Combed Cotton',
    reusability: 'Multi-year durable apparel (5+ years)',
    packagingType: 'Recycled Kraft Mailer Bag',
    sustainabilityCharacteristics: [
      'Grown without synthetic pesticides',
      'Low-water botanical dye process',
      'Biodegradable natural fiber',
    ],
    materialScore: 27,
    reusabilityScore: 25,
    packagingScore: 17,
    lifecycleScore: 16,
  },
  {
    name: 'Hemp & Organic Cotton Utility Overshirt',
    description:
      'Structured overshirt woven from a 55% hemp and 45% organic cotton blend with corozo nut buttons. Naturally breathable, durable, and softens with every wash.',
    price: 1499,
    category: 'Sustainable Clothing',
    image: '/images/hemp-overshirt.jpg',
    stock: 16,
    rating: 4.9,
    numReviews: 43,
    featured: false,
    ecoBadge: 'Hemp Blend',
    material: '55% Hemp, 45% Organic Cotton, Corozo Buttons',
    reusability: 'Long-wear garment (8+ years)',
    packagingType: 'Plastic-Free Folded Kraft Box',
    sustainabilityCharacteristics: [
      'Hemp requires minimal irrigation',
      'Natural tagua nut buttons (zero plastic)',
      'High tensile strength fabric',
    ],
    materialScore: 29,
    reusabilityScore: 28,
    packagingScore: 18,
    lifecycleScore: 18,
  },
  {
    name: 'Air-Purifying Snake Plant in Terracotta Pot',
    description:
      'Low-maintenance Sansevieria indoor plant potted in a breathable kiln-fired natural terracotta planter with peat-free coconut coir soil blend.',
    price: 599,
    category: 'Indoor Plants',
    image: '/images/snake-plant.jpg',
    stock: 22,
    rating: 4.8,
    numReviews: 112,
    featured: true,
    ecoBadge: 'Peat-Free Soil',
    material: 'Living Flora, Natural Terracotta & Coir Soil',
    reusability: 'Living perennial plant & reusable pot',
    packagingType: 'Corrugated Cardboard Cradle (Zero Foam)',
    sustainabilityCharacteristics: [
      'Peat-free coconut coir potting mix',
      'Reusable unglazed clay pot',
      'Improves indoor greenery & humidity',
    ],
    materialScore: 28,
    reusabilityScore: 27,
    packagingScore: 17,
    lifecycleScore: 18,
  },
  {
    name: 'Peace Lily Desk Planter in Recycled Ceramic',
    description:
      'Lush Spathiphyllum plant housed in a matte sage-glazed pot crafted with 40% reclaimed ceramic clay. Thrives in indirect indoor light.',
    price: 649,
    category: 'Indoor Plants',
    image: '/images/peace-lily.jpg',
    stock: 18,
    rating: 4.7,
    numReviews: 54,
    featured: false,
    ecoBadge: 'Reclaimed Clay',
    material: 'Living Plant & 40% Reclaimed Ceramic',
    reusability: 'Long-lived indoor plant & planter',
    packagingType: '100% Recyclable Cardboard Wrap',
    sustainabilityCharacteristics: [
      'Uses reclaimed studio clay waste',
      'Organic compost soil base',
      'Zero polystyrene packing peanuts',
    ],
    materialScore: 26,
    reusabilityScore: 26,
    packagingScore: 17,
    lifecycleScore: 17,
  },
  {
    name: 'Organic Shade-Grown Matcha Green Tea Tin',
    description:
      'First-harvest organic culinary and ceremonial grade matcha stone-ground from shade-grown leaves. Packaged in a reusable tinplate canister.',
    price: 549,
    category: 'Organic Food',
    image: '/images/organic-matcha.jpg',
    stock: 35,
    rating: 4.9,
    numReviews: 91,
    featured: true,
    ecoBadge: '100% Organic',
    material: 'Organic Tea Leaves in Tinplate Canister',
    reusability: 'Consumable; reusable/recyclable metal tin',
    packagingType: 'Plastic-Free Aluminum/Tin Canister',
    sustainabilityCharacteristics: [
      'Grown without synthetic fertilizers',
      'Infinitely recyclable metal tin',
      'Compostable spent tea leaves',
    ],
    materialScore: 26,
    reusabilityScore: 16,
    packagingScore: 18,
    lifecycleScore: 17,
  },
  {
    name: 'Raw Wildflower Honey in Reusable Glass Jar',
    description:
      'Unfiltered raw wildflower honey harvested from pesticide-free meadows in small batches. Sealed in a wide-mouth glass jar made to be upcycled for pantry storage.',
    price: 349,
    category: 'Organic Food',
    image: '/images/raw-honey.jpg',
    stock: 44,
    rating: 4.8,
    numReviews: 105,
    featured: false,
    ecoBadge: 'Pollinator Safe',
    material: 'Raw Honey, Glass Jar & Tin Lid',
    reusability: 'Reusable glass storage jar after use',
    packagingType: 'Recycled Honeycomb Paper Cushion',
    sustainabilityCharacteristics: [
      'Supports sustainable apiary practices',
      'Zero-plastic glass container',
      'Minimal paper label with soy ink',
    ],
    materialScore: 25,
    reusabilityScore: 21,
    packagingScore: 19,
    lifecycleScore: 17,
  },
  {
    name: 'Post-Consumer Recycled Kraft Notebooks (3-Pack)',
    description:
      'Set of three thread-bound A5 notebooks made entirely from 100% post-consumer recycled paper and printed with vegetable-based inks.',
    price: 299,
    category: 'Recycled Goods',
    image: '/images/recycled-notebook.jpg',
    stock: 55,
    rating: 4.7,
    numReviews: 83,
    featured: false,
    ecoBadge: '100% Recycled',
    material: '100% Post-Consumer Recycled Paper',
    reusability: 'Recyclable & compostable after use',
    packagingType: 'Paper Belly Band (Zero Shrink Wrap)',
    sustainabilityCharacteristics: [
      'Chlorine-free recycled pulp',
      'Soy & vegetable ink grid lines',
      'No plastic spiral binding',
    ],
    materialScore: 28,
    reusabilityScore: 17,
    packagingScore: 20,
    lifecycleScore: 18,
  },
  {
    name: 'Recycled Fiber & Cork Desk Organizer Tray',
    description:
      'Minimalist modular desk tray molded from recycled paper composite and lined with natural cork to keep pens, cables, and stationery tidy.',
    price: 599,
    category: 'Recycled Goods',
    image: '/images/desk-organizer.jpg',
    stock: 24,
    rating: 4.6,
    numReviews: 47,
    featured: false,
    ecoBadge: 'Recycled Material',
    material: 'Compressed Recycled Fiber & Natural Cork',
    reusability: 'Long-term desk accessory (7+ years)',
    packagingType: 'Unbleached Corrugated Box',
    sustainabilityCharacteristics: [
      'Diverts paper pulp from landfill',
      'Renewable cork cushion base',
      'Water-based protective finish',
    ],
    materialScore: 27,
    reusabilityScore: 27,
    packagingScore: 18,
    lifecycleScore: 17,
  },
  {
    name: 'Compostable Swedish Dishcloths (Pack of 6)',
    description:
      'Ultra-absorbent reusable cleaning cloths made from 70% FSC wood cellulose and 30% cotton. One cloth replaces up to 15 rolls of disposable paper towels.',
    price: 299,
    category: 'Household Products',
    image: '/images/swedish-dishcloths.jpg',
    stock: 64,
    rating: 4.9,
    numReviews: 178,
    featured: true,
    ecoBadge: 'Home Compostable',
    material: '70% Wood Cellulose & 30% Cotton',
    reusability: 'Washable 200+ times; replaces 90 paper rolls',
    packagingType: 'Minimal Recycled Paper Sleeve',
    sustainabilityCharacteristics: [
      '100% home-compostable at end of life',
      'Replaces single-use paper towels',
      'Water-based botanical prints',
    ],
    materialScore: 28,
    reusabilityScore: 28,
    packagingScore: 20,
    lifecycleScore: 20,
  },
  {
    name: 'Beechwood & Coconut Coir Dish Brush Set',
    description:
      'Plastic-free kitchen scrubber set featuring an oiled European beechwood handle, replaceable brush head, and natural coconut coir bristles.',
    price: 349,
    category: 'Household Products',
    image: '/images/coconut-dish-brush.jpg',
    stock: 38,
    rating: 4.7,
    numReviews: 119,
    featured: false,
    ecoBadge: 'Zero Microplastics',
    material: 'Beechwood & Natural Coconut Coir Bristles',
    reusability: 'Replaceable brush heads extend handle life',
    packagingType: 'Kraft Cardboard Box with Paper Tape',
    sustainabilityCharacteristics: [
      'Sheds zero synthetic microplastics',
      'Replaceable head reduces waste',
      'Compostable wooden handle',
    ],
    materialScore: 27,
    reusabilityScore: 25,
    packagingScore: 19,
    lifecycleScore: 19,
  },
];

/**
 * Looks up a user by email; creates the account only if it does not already exist.
 * Returns { user, created } so the caller knows whether a new record was inserted.
 */
const ensureUser = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return { user: existing, created: false };
  }
  // User.create() triggers the User pre('save') hook to hash the password with bcryptjs.
  const user = await User.create({ name, email, password, role });
  return { user, created: true };
};

/**
 * Safely seeds missing demo users, sample products, historical orders, and a subscriber
 * without deleting or overwriting existing database records (idempotent / safe to re-run).
 * Option `closeConnection`: kept true for CLI (`npm run seed`), set false in automated tests.
 */
const seedDatabase = async ({ closeConnection = true } = {}) => {
  // Connect to MongoDB using MONGO_URI.
  await connectDB();

  // Create demo Admin and Customer accounts only if their email addresses are not already in MongoDB.
  console.log('Ensuring demo Admin and Customer accounts exist...');
  const { user: adminUser, created: adminCreated } = await ensureUser({
    name: 'Aarav Verma (Admin)',
    email: 'admin@ecobasket.com',
    password: 'AdminPassword123',
    role: 'admin',
  });

  const { user: customerUser, created: customerCreated } = await ensureUser({
    name: 'Maya Nair',
    email: 'customer@ecobasket.com',
    password: 'CustomerPassword123',
    role: 'customer',
  });

  // Loop through all 16 sample products and insert each one only if no product shares its name.
  console.log('Ensuring sustainable products exist...');
  const seededProducts = [];
  let productsCreated = 0;
  for (const item of sampleProducts) {
    let product = await Product.findOne({ name: item.name });
    if (!product) {
      // Product.create() triggers Product.js pre('save') hook to compute `ecoScore`.
      product = await Product.create(item);
      productsCreated += 1;
    }
    seededProducts.push(product);
  }

  // Add two example orders so the customer and admin order pages have demo data.
  console.log('Ensuring sample historical orders exist...');
  const sampleOrders = [
    {
      orderId: 'ECO-2026-104A2B',
      user: customerUser._id,
      items: [
        {
          product: seededProducts[2]._id,
          name: seededProducts[2].name,
          image: seededProducts[2].image,
          price: seededProducts[2].price,
          quantity: 1,
        },
        {
          product: seededProducts[4]._id,
          name: seededProducts[4].name,
          image: seededProducts[4].image,
          price: seededProducts[4].price,
          quantity: 2,
        },
      ],
      shippingAddress: {
        fullName: 'Maya Nair',
        email: 'customer@ecobasket.com',
        phone: '+91 98765 43210',
        houseNumber: '42',
        addressLine: 'Indiranagar 12th Main',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
      paymentMethod: 'COD',
      paymentStatus: 'Paid',
      subtotal: 1297,
      shippingCost: 0,
      totalAmount: 1297,
      status: 'Delivered',
      statusHistory: [
        { status: 'Placed', note: 'Order placed with Cash on Delivery (COD).' },
        { status: 'Confirmed', note: 'Order confirmed by EcoBasket fulfillment team.' },
        { status: 'Processing', note: 'Packed in plastic-free kraft box.' },
        { status: 'Shipped', note: 'Dispatched via carbon-conscious courier.' },
        { status: 'Delivered', note: 'Delivered to customer doorstep; COD cash collected.' },
      ],
    },
    {
      orderId: 'ECO-2026-209C7D',
      user: customerUser._id,
      items: [
        {
          product: seededProducts[0]._id,
          name: seededProducts[0].name,
          image: seededProducts[0].image,
          price: seededProducts[0].price,
          quantity: 1,
        },
        {
          product: seededProducts[14]._id,
          name: seededProducts[14].name,
          image: seededProducts[14].image,
          price: seededProducts[14].price,
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: 'Maya Nair',
        email: 'customer@ecobasket.com',
        phone: '+91 98765 43210',
        houseNumber: '42',
        addressLine: 'Indiranagar 12th Main',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      subtotal: 548,
      shippingCost: 49,
      totalAmount: 597,
      status: 'Processing',
      statusHistory: [
        { status: 'Placed', note: 'Order placed with Cash on Delivery (COD).' },
        { status: 'Confirmed', note: 'Order confirmed.' },
        { status: 'Processing', note: 'Being prepared at EcoBasket warehouse.' },
      ],
    },
  ];

  // Insert each sample order only if its unique orderId does not exist yet.
  let ordersCreated = 0;
  for (const orderData of sampleOrders) {
    const existingOrder = await Order.findOne({ orderId: orderData.orderId });
    if (!existingOrder) {
      await Order.create(orderData);
      ordersCreated += 1;
    }
  }

  // Add one sample newsletter subscription only if it is not already present.
  let subscriberCreated = false;
  const existingSubscriber = await Subscriber.findOne({ email: 'maya.nair@example.com' });
  if (!existingSubscriber) {
    await Subscriber.create({ email: 'maya.nair@example.com' });
    subscriberCreated = true;
  }

  console.log('Safe seed completed!');
  console.log(`- Products created: ${productsCreated} (total sample catalog: ${seededProducts.length})`);
  console.log(`- Demo Admin (${adminUser.email}): ${adminCreated ? 'created' : 'already exists (preserved)'}`);
  console.log(`- Demo Customer (${customerUser.email}): ${customerCreated ? 'created' : 'already exists (preserved)'}`);
  console.log(`- Sample Orders created: ${ordersCreated}`);
  console.log(`- Sample Subscriber: ${subscriberCreated ? 'created' : 'already exists (preserved)'}`);

  // Close the MongoDB socket when run from CLI so the Node process can exit cleanly.
  if (closeConnection) {
    await mongoose.connection.close();
  }

  return {
    productsCreated,
    totalCatalogCount: seededProducts.length,
    adminCreated,
    customerCreated,
    ordersCreated,
    subscriberCreated,
  };
};

// Only execute seedDatabase() automatically when run directly via `node seed/seedData.js` (`npm run seed`).
// Automated tests in backend/tests/seed.test.js import seedDatabase without triggering an immediate CLI run.
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Seeding error:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase, sampleProducts };
