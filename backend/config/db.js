const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (uri && uri.trim() !== '') {
    try {
      console.log('Connecting to specified MongoDB URI...');
      await mongoose.connect(uri);
      console.log(`MongoDB Connected successfully to: ${mongoose.connection.host}`);
      return;
    } catch (err) {
      console.warn(`Connection to MONGODB_URI failed: ${err.message}.`);
      console.warn('Falling back to local in-memory MongoDB server for testing/evaluation...');
    }
  }

  // Fallback to MongoMemoryServer so application works out of the box
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create();
    const memoryUri = mongodInstance.getUri();
    await mongoose.connect(memoryUri);
    console.log(`[SpendWise Dev Mode] In-Memory MongoDB connected at: ${memoryUri}`);
    console.log('[SpendWise Dev Mode] Set MONGODB_URI in .env to use a persistent MongoDB instance or Atlas.');
  } catch (memErr) {
    console.error('Fatal Error: Could not start MongoDB connection:', memErr.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };
