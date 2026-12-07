import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { User } from './models/index.js';
import { seedDatabase } from './seed/seed.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const existingUsers = await User.countDocuments();
  if (existingUsers === 0) {
    const { adminEmail } = await seedDatabase();
    console.log(`Auto-seeded initial Novira store & admin (${adminEmail})`);
  }

  const cloudinaryReady = configureCloudinary();
  if (!cloudinaryReady) {
    console.warn('Cloudinary credentials not configured; upload endpoints will require env keys.');
  }

  app.listen(PORT, () => {
    console.log(`Novira API running on http://localhost:${PORT}`);
  });
};

startServer();
