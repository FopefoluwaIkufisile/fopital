import 'dotenv/config';
import { PrismaService } from '../prisma/prisma.service';
import { PlaidTokenCipher } from './plaid-token.crypto';
import { migratePlaidTokens } from './plaid-token-migration';

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const cipher = new PlaidTokenCipher();
  const prisma = new PrismaService();

  try {
    const result = await migratePlaidTokens(prisma, cipher);
    console.log('Plaid token migration:', result);
    if (result.skipped > 0) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch(() => {
  console.error('Plaid token migration failed; check the database and encryption key.');
  process.exitCode = 1;
});
