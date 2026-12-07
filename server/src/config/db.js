import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

/**
 * Connects to MongoDB using MONGODB_URI.
 * In development without a local MongoDB service, falls back to a local embedded MongoDB instance.
 */
export const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI;
  const targetUri = configuredUri || 'mongodb://127.0.0.1:27017/novira';

  try {
    const conn = await mongoose.connect(targetUri, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (configuredUri || process.env.NODE_ENV === 'production') {
      console.error('MongoDB connection error:', error.message);
      process.exit(1);
    }

    console.warn('Local MongoDB service not detected on 127.0.0.1:27017. Starting embedded local dev MongoDB...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve(process.cwd(), '.local-mongo');
    fs.mkdirSync(dbPath, { recursive: true });

    let mongod;
    try {
      mongod = await MongoMemoryServer.create({
        instance: { dbPath, storageEngine: 'wiredTiger' },
      });
    } catch {
      mongod = await MongoMemoryServer.create();
    }

    const memUri = mongod.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`Embedded dev MongoDB connected (${dbPath})`);
    return conn;
  }
};
