const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const { connectDB, isDatabaseConnected } = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { sampleCategories, sampleProducts } = require('../data/sampleProducts');

const LEGACY_FABRIC_CATEGORIES = [
  'Cotton Poplin',
  'Twill & Drill',
  'Grey Cloth (Greige)',
  'Satin & Sateen',
  'Linen Blends',
  'Jacquard & Canvas',
];

/**
 * Seeds sample saree categories and products into MongoDB if empty,
 * and migrates legacy initial fabric categories to the 3 saree categories.
 */
async function seedIfEmpty() {
  if (!isDatabaseConnected()) return;

  const existingCategories = await Category.find();
  const hasLegacyDefaults = existingCategories.some((c) =>
    LEGACY_FABRIC_CATEGORIES.includes(c.name)
  );

  if (existingCategories.length === 0 || hasLegacyDefaults) {
    await Category.deleteMany({});
    await Category.insertMany(sampleCategories);
    console.log(`Synced ${sampleCategories.length} saree categories into MongoDB.`);
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const productsToInsert = sampleProducts.map(({ _id, ...rest }) => rest);
    await Product.insertMany(productsToInsert);
    console.log(`Seeded ${productsToInsert.length} sample powerloom sarees into MongoDB.`);
  }
}

if (require.main === module) {
  (async () => {
    const connected = await connectDB();
    if (!connected) {
      console.error('Cannot run seed script: valid MONGODB_URI is required in server/.env');
      process.exit(1);
    }
    await seedIfEmpty();
    console.log('Seed completed successfully.');
    process.exit(0);
  })();
}

module.exports = { seedIfEmpty };
