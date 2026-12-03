const mongoose = require("mongoose");

const connectDatabase = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("[Database] Missing MONGO_URI in environment variables.");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[Database] Connected to MongoDB host: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database] Connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDatabase;
