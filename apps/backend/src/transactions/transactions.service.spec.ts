import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { PrismaService } from '../prisma/prisma.service';

describe('TransactionsService', () => {
  let service: TransactionsService;
  const mockPrisma = {
    account: {
      findFirst: jest.fn(),
    },
    userCategoryCorrection: {
      findMany: jest.fn(),
    },
    transaction: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should preserve category alignment when Gemini fails', async () => {
    mockPrisma.account.findFirst.mockResolvedValue({
      id: 'account-1',
    });

    mockPrisma.userCategoryCorrection.findMany.mockResolvedValue([
      {
        merchantPattern: 'netflix',
        category: 'Entertainment',
      },
    ]);

    mockPrisma.transaction.findUnique.mockResolvedValue(null);

    mockPrisma.transaction.create.mockResolvedValue({});

    jest
      .spyOn(service, 'categorizeTransactionWithGemini')
      .mockRejectedValue(new Error('Gemini unavailable'));

    jest
      .spyOn(service, 'categorizeTransaction')
      .mockImplementation((description) => {
        if (description === 'Netflix') return 'Entertainment';
        if (description === 'Walmart') return 'Groceries';
        if (description === 'Uber') return 'Transport';
        return 'Uncategorized';
      });

    const result = await service.createBulkTransactions('user-1', 'account-1', {
      transactions: [
        {
          description: 'Netflix',
          amount: 15,
          transactionType: 'EXPENSE',
        },
        {
          description: 'Walmart',
          amount: 45,
          transactionType: 'EXPENSE',
        },
        {
          description: 'Uber',
          amount: 12,
          transactionType: 'EXPENSE',
        },
      ],
    });

    expect(result.succeeded).toBe(3);

    expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          description: 'Netflix',
          category: 'Entertainment',
        }),
      }),
    );

    expect(result.rejected).toBe(0);

    expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          description: 'Walmart',
          category: 'Groceries',
        }),
      }),
    );

    expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          description: 'Uber',
          category: 'Transport',
        }),
      }),
    );
  });
});
