import type { PrismaService } from '../prisma/prisma.service';
import { PlaidTokenCipher } from './plaid-token.crypto';
import { migratePlaidTokens } from './plaid-token-migration';

describe('migratePlaidTokens', () => {
  const cipher = new PlaidTokenCipher(Buffer.alloc(32, 1).toString('base64'));
  const token = 'access-sandbox-test';
  const mock = {
    account: { findMany: jest.fn(), updateMany: jest.fn() },
    $transaction: jest.fn(),
  };
  const prisma = mock as unknown as PrismaService;

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('updates only legacy tokens and preserves already encrypted tokens', async () => {
    mock.account.findMany.mockResolvedValue([
      { id: 'legacy', plaidAccessToken: token },
      { id: 'encrypted', plaidAccessToken: cipher.encrypt(token) },
    ]);
    mock.$transaction.mockResolvedValue([{ count: 1 }]);

    expect(await migratePlaidTokens(prisma, cipher)).toEqual({
      migrated: 1, alreadyEncrypted: 1, skipped: 0,
    });
    expect(mock.account.updateMany).toHaveBeenCalledTimes(1);
    const write = mock.account.updateMany.mock.calls[0][0];
    expect(write.where).toEqual({ id: 'legacy', plaidAccessToken: token });
    expect(Object.keys(write.data)).toEqual(['plaidAccessToken']);
    expect(cipher.decrypt(write.data.plaidAccessToken)).toBe(token);
  });

  it('is safe to rerun after encryption', async () => {
    mock.account.findMany.mockResolvedValue([
      { id: 'encrypted', plaidAccessToken: cipher.encrypt(token) },
    ]);
    expect(await migratePlaidTokens(prisma, cipher)).toEqual({
      migrated: 0, alreadyEncrypted: 1, skipped: 0,
    });
    expect(mock.$transaction).not.toHaveBeenCalled();
  });

  it('validates existing encryption before writing any legacy token', async () => {
    const otherCipher = new PlaidTokenCipher(Buffer.alloc(32, 2).toString('base64'));
    mock.account.findMany.mockResolvedValue([
      { id: 'legacy', plaidAccessToken: token },
      { id: 'encrypted', plaidAccessToken: otherCipher.encrypt(token) },
    ]);
    await expect(migratePlaidTokens(prisma, cipher)).rejects.toThrow('Could not decrypt Plaid token');
    expect(mock.account.updateMany).not.toHaveBeenCalled();
    expect(mock.$transaction).not.toHaveBeenCalled();
  });

  it('reports a token changed concurrently without overwriting it', async () => {
    mock.account.findMany.mockResolvedValue([{ id: 'legacy', plaidAccessToken: token }]);
    mock.$transaction.mockResolvedValue([{ count: 0 }]);
    expect(await migratePlaidTokens(prisma, cipher)).toEqual({
      migrated: 0, alreadyEncrypted: 0, skipped: 1,
    });
  });
});
