// ============================================================================
//  MongoDB connection (via Mongoose)
//
//  On first connect a login account is seeded so you can sign in immediately
//  without registering manually.
// ============================================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/cookieautomation";

// Only the two modules this tool ships with.
const DEFAULT_FEATURES = {
  cookie_banner: true,
  age_gate: true
};

async function seedUsers() {
  const seeds = [
    {
      name: "Admin",
      email: (process.env.SEED_ADMIN_EMAIL || "hello@kushalarora.in").toLowerCase(),
      password: process.env.SEED_ADMIN_PASSWORD || "admin123"
    },
    {
      name: "vishal",
      email: "vishal@launchigo.in",
      password: process.env.SEED_USER_PASSWORD || "vishal123"
    }
  ];

  for (const s of seeds) {
    const existing = await User.findOne({ email: s.email });
    if (!existing) {
      await User.create({
        name: s.name,
        email: s.email,
        password: bcrypt.hashSync(s.password, 12),
        role: "user",
        features_enabled: DEFAULT_FEATURES
      });
      console.log(`👤 Seeded login → ${s.email} / ${s.password}`);
    }
  }
}

async function testConnection() {
  await mongoose.connect(MONGODB_URI);
  console.log(`✅ MongoDB connected → ${MONGODB_URI}`);
  await seedUsers();
}

module.exports = { mongoose, testConnection };
