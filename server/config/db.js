import mongoose from 'mongoose';

// Connects to MongoDB Atlas using the address saved in .env
export default async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1); // stop the server, because it can't work without the database
  }
}