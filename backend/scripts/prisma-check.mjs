import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

console.log('URL(prisma)=', process.env.DATABASE_URL);

// Pass the URL explicitly so we know Prisma uses THIS connection string
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } }
});

try {
  const rows = await prisma.$queryRawUnsafe('SELECT current_database() AS db, current_user AS usr');
  console.log('✅ prisma connected as:', rows[0]);
} catch (e) {
  console.error('❌ prisma not connected:', e.message);
} finally {
  await prisma.$disconnect();
}
