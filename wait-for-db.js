import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client/index.js';

const connectionString = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function waitForDatabase() {
  let retries = 30;
  while (retries > 0) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log('Database is ready!');
      await prisma.$disconnect();
      process.exit(0);
    } catch (error) {
      retries--;
      if (retries === 0) {
        console.error('Failed to connect to database after 30 retries');
        process.exit(1);
      }
      console.log(`Database is unavailable - sleeping (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
}

waitForDatabase();

