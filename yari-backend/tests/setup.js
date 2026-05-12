import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { jest } from '@jest/globals';
dotenv.config();

jest.setTimeout(60000);

// Connect to the TEST database
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI);
});

// Clean up ALL collections after every test
afterEach(async () => {
  if (mongoose.connection.readyState !== 1) return;
  const collections = Object.keys(mongoose.connection.collections);
  for (const name of collections) {
    await mongoose.connection.collections[name].deleteMany({});
  }
});

// Disconnect after all tests done
afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
});
