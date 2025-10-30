import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const rows = await prisma.$queryRawUnsafe(
    'SELECT current_database() AS db, current_user AS usr'
  );
  console.log('✅ Connected as:', rows[0]);
} catch (e) {
  console.error('❌ Not connected:', e.message);
} finally {
  await prisma.$disconnect();
}
