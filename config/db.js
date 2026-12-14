import mongoose from "mongoose";

// Connects to MongoDB Atlas using the connection string stored in the .env file
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // Stop early with a friendly message if the connection string was never added
  if (!uri || uri === "your_mongodb_connection_string") {
    console.error("❌ MONGODB_URI is missing. Open the .env file and paste your MongoDB Atlas connection string.");
    process.exit(1);
  }

  try {
    const connection = await mongoose.connect(uri);
    console.log(`✅ MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    console.error("   Check your connection string, database password and Atlas Network Access (IP whitelist).");
    process.exit(1);
  }
};

export default connectDB;
