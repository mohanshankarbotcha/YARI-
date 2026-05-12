import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is not defined in .env');
    }

    await mongoose.connect(uri);
    console.log('✅ MongoDB connected (Atlas)');
  } catch (error) {
    console.warn(`⚠️ Atlas connection failed: ${error.message}`);
    console.log('🔄 Falling back to in-memory MongoDB (MongoMemoryServer)...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      await mongoose.connect(mongoServer.getUri());
      console.log('✅ MongoDB connected (Local In-Memory Fallback)');
    } catch (fallbackError) {
      console.error('❌ Failed to start local MongoDB fallback:', fallbackError.message);
      process.exit(1);
    }
  }
};

export default connectDB;

