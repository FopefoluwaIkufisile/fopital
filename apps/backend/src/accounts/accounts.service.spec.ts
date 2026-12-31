import { AccountsService } from './accounts.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AccountsService', () => {
  const mockPrisma = {
    account: { findFirst: jest.fn() },
  };
  const service = new AccountsService(mockPrisma as unknown as PrismaService);
  const account = {
    id: 'account-1',
    userId: 'user-1',
    accountName: 'Checking',
    balance: 100,
    createdAt: new Date('2026-12-31'),
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns a linked-account flag without returning provider credentials', async () => {
    mockPrisma.account.findFirst.mockResolvedValue({
      ...account,
      plaidAccessToken: 'v1:synthetic-token',
      plaidAccountId: 'plaid-account',
    });
    const result = await service.getAccount('user-1', 'account-1');
    expect(result).toEqual({ account: { ...account, isLinked: true } });
    expect(mockPrisma.account.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1', id: 'account-1' } }),
    );
  });

  it.each([
    { plaidAccessToken: null, plaidAccountId: null },
    { plaidAccessToken: 'v1:synthetic-token', plaidAccountId: null },
  ])('reports an account without a complete link as unlinked', async (link) => {
    mockPrisma.account.findFirst.mockResolvedValue({ ...account, ...link });
    expect(await service.getAccount('user-1', 'account-1')).toEqual({
      account: { ...account, isLinked: false },
    });
  });

  it('rejects an account outside the current user', async () => {
    mockPrisma.account.findFirst.mockResolvedValue(null);
    await expect(service.getAccount('user-2', 'account-1')).rejects.toThrow('Not Allowed');
    expect(mockPrisma.account.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-2', id: 'account-1' } }),
    );
  });
});
