import mongoose from "mongoose";

export default async function connection() {
  try {
    const db = await mongoose.connect(process.env.MONGO_URI);
    console.log('🔥 Connected to Database');
    return db;
  } catch (error) {
    console.error('❌ Error connecting to DB:', error.message);
    throw error;
  }
}