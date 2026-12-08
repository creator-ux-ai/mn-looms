const path = require('path');
const readline = require('readline');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const { connectDB } = require('../config/db');
const Admin = require('../models/Admin');

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function run() {
  const connected = await connectDB();
  if (!connected) {
    console.error('Please set a valid MONGODB_URI in server/.env before creating an admin.');
    process.exit(1);
  }

  const existingCount = await Admin.countDocuments();
  if (existingCount > 0) {
    console.log('An admin account already exists in the database.');
    process.exit(0);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    const name = (await ask(rl, 'Admin Name: ')).trim();
    const email = (await ask(rl, 'Admin Email: ')).trim().toLowerCase();
    const password = (await ask(rl, 'Admin Password (min 6 chars): ')).trim();

    if (!name || !email || password.length < 6) {
      console.error('Invalid input. Name, email, and a password of at least 6 characters are required.');
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await Admin.create({ name, email, password: hashedPassword });
    console.log(`Admin account created successfully for ${email}!`);
  } finally {
    rl.close();
    process.exit(0);
  }
}

run();
