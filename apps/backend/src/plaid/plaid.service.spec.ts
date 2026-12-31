import { PlaidService } from './plaid.service';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionsService } from '../transactions/transactions.service';
import { PlaidApi } from 'plaid';

jest.mock('plaid', () => ({
  ...jest.requireActual('plaid'),
  PlaidApi: jest.fn(),
}));

describe('PlaidService', () => {
  let service: PlaidService;

  const mockPlaid = {
    transactionsSync: jest.fn(),
    accountsBalanceGet: jest.fn(),
  };

  const tx = {
    account: {
      updateMany: jest.fn(),
    },
    transaction: {
      upsert: jest.fn(),
      deleteMany: jest.fn(),
    },
  };

  const mockPrisma = {
    account: {
      findFirst: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockTransactions = {
    categorizeTransaction: jest.fn(),
  };

  const account = {
    id: 'account-1',
    userId: 'user-1',
    plaidAccessToken: 'test-token',
    plaidAccountId: 'bank-1',
    plaidSyncCursor: 'old-cursor',
  };

  const transaction = (id: string, amount = 20) => ({
    transaction_id: id,
    account_id: 'bank-1',
    amount,
    merchant_name: 'Walmart',
    name: 'Walmart',
    date: '2026-12-20',
  });

  const page = (
    added: ReturnType<typeof transaction>[],
    modified: ReturnType<typeof transaction>[],
    removed: { transaction_id: string }[],
    cursor: string,
    hasMore = false,
  ) => ({
    data: {
      added,
      modified,
      removed,
      next_cursor: cursor,
      has_more: hasMore,
    },
  });

  beforeEach(() => {
    jest.resetAllMocks();

    jest
      .mocked(PlaidApi)
      .mockImplementation(() => mockPlaid as unknown as PlaidApi);

    mockPrisma.account.findFirst.mockResolvedValue(account);

    mockPrisma.$transaction.mockImplementation(
      async (callback: (db: typeof tx) => Promise<unknown>) => callback(tx),
    );

    tx.account.updateMany.mockResolvedValue({ count: 1 });

    mockTransactions.categorizeTransaction.mockReturnValue('Groceries');

    mockPlaid.accountsBalanceGet.mockResolvedValue({
      data: {
        accounts: [
          {
            account_id: 'bank-1',
            balances: { current: 500 },
          },
        ],
      },
    });

    service = new PlaidService(
      mockPrisma as unknown as PrismaService,
      mockTransactions as unknown as TransactionsService,
    );
  });

  it('should apply all pages and persist the final cursor', async () => {
    mockPlaid.transactionsSync
      .mockResolvedValueOnce(
        page([transaction('txn-1')], [], [], 'next-cursor', true),
      )
      .mockResolvedValueOnce(
        page(
          [],
          [transaction('txn-2', 45)],
          [{ transaction_id: 'txn-3' }],
          'final-cursor',
        ),
      );

    const result = await service.syncTransactions('user-1', 'account-1');

    expect(mockPlaid.transactionsSync).toHaveBeenCalledTimes(2);

    expect(mockPlaid.transactionsSync).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        cursor: 'next-cursor',
        options: { account_id: 'bank-1' },
      }),
    );

    expect(tx.transaction.upsert).toHaveBeenCalledTimes(2);

    expect(tx.transaction.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'txn-2',
          accountId: 'account-1',
        },
        update: {
          amount: 45,
          description: 'Walmart',
          transactionType: 'EXPENSE',
          createdAt: new Date('2026-12-20T00:00:00.000Z'),
        },
      }),
    );

    expect(tx.transaction.deleteMany).toHaveBeenCalledWith({
      where: {
        accountId: 'account-1',
        id: { in: ['txn-3'] },
      },
    });

    expect(tx.account.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          plaidSyncCursor: 'final-cursor',
          balance: 500,
        },
      }),
    );

    expect(result.added).toBe(1);
    expect(result.modified).toBe(1);
    expect(result.removed).toBe(1);
  });

  it('should restart from the original cursor when pagination changes', async () => {
    mockPlaid.transactionsSync
      .mockResolvedValueOnce(
        page([transaction('discarded')], [], [], 'next-cursor', true),
      )
      .mockRejectedValueOnce({
        response: {
          data: {
            error_code: 'TRANSACTIONS_SYNC_MUTATION_DURING_PAGINATION',
          },
        },
      })
      .mockResolvedValueOnce(
        page([transaction('valid')], [], [], 'final-cursor'),
      );

    await service.syncTransactions('user-1', 'account-1');

    expect(mockPlaid.transactionsSync).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        cursor: 'old-cursor',
      }),
    );

    expect(tx.transaction.upsert).toHaveBeenCalledTimes(1);

    expect(tx.transaction.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'valid',
          accountId: 'account-1',
        },
      }),
    );
  });

  it('should not write partial results when pagination fails', async () => {
    mockPlaid.transactionsSync
      .mockResolvedValueOnce(
        page([transaction('txn-1')], [], [], 'next-cursor', true),
      )
      .mockRejectedValueOnce(new Error('Network unavailable'));

    await expect(
      service.syncTransactions('user-1', 'account-1'),
    ).rejects.toThrow('Plaid synchronization failed');

    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    expect(tx.transaction.upsert).not.toHaveBeenCalled();
  });

  it('should reject stale concurrent synchronization', async () => {
    mockPlaid.transactionsSync.mockResolvedValue(
      page([transaction('txn-1')], [], [], 'final-cursor'),
    );

    tx.account.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      service.syncTransactions('user-1', 'account-1'),
    ).rejects.toThrow('Another synchronization completed');

    expect(tx.transaction.upsert).not.toHaveBeenCalled();
  });

  it.each([null, 0])(
    'should correctly handle a returned balance of %s',
    async (balance) => {
      mockPlaid.transactionsSync.mockResolvedValue(
        page([], [], [], 'final-cursor'),
      );

      mockPlaid.accountsBalanceGet.mockResolvedValue({
        data: {
          accounts: [
            {
              account_id: 'bank-1',
              balances: { current: balance },
            },
          ],
        },
      });

      await service.syncTransactions('user-1', 'account-1');

      const data = tx.account.updateMany.mock.calls[0][0].data;

      if (balance === null) {
        expect(data).not.toHaveProperty('balance');
      } else {
        expect(data.balance).toBe(0);
      }
    },
  );

  it('should reject synchronization of an unauthorized account', async () => {
    mockPrisma.account.findFirst.mockResolvedValue(null);

    await expect(
      service.syncTransactions('user-1', 'account-2'),
    ).rejects.toThrow('No linked bank account');

    expect(mockPlaid.transactionsSync).not.toHaveBeenCalled();
  });
});
