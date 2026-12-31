import type { PrismaService } from '../prisma/prisma.service';
import { PlaidTokenCipher, PLAID_TOKEN_PREFIX } from './plaid-token.crypto';

export async function migratePlaidTokens(prisma: PrismaService, cipher: PlaidTokenCipher) {
  const accounts = await prisma.account.findMany({
    where: { plaidAccessToken: { not: null } },
    select: { id: true, plaidAccessToken: true },
  });

  const legacy: { id: string; token: string }[] = [];
  let alreadyEncrypted = 0;

  for (const account of accounts) {
    const token = account.plaidAccessToken;
    if (!token) throw new Error('Unexpected stored Plaid token format');
    if (token.startsWith(PLAID_TOKEN_PREFIX)) {
      cipher.decrypt(token);
      alreadyEncrypted++;
    } else if (token.startsWith('access-')) {
      legacy.push({ id: account.id, token });
    } else {
      throw new Error('Unexpected stored Plaid token format');
    }
  }

  const results = legacy.length
    ? await prisma.$transaction(
        legacy.map(({ id, token }) =>
          prisma.account.updateMany({
            where: { id, plaidAccessToken: token },
            data: { plaidAccessToken: cipher.encrypt(token) },
          }),
        ),
      )
    : [];

  const migrated = results.reduce((total, result) => total + result.count, 0);
  return { migrated, alreadyEncrypted, skipped: legacy.length - migrated };
}
