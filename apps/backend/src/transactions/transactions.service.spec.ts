import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { GoogleGenerativeAI } from '@google/generative-ai';

jest.mock('@google/generative-ai');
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
    jest.restoreAllMocks();
    jest.resetAllMocks();
    jest.replaceProperty(process, 'env', {
      ...process.env,
      ENABLE_GEMINI_CATEGORIZATION: 'true',
    });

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

  afterEach(() => {
    jest.restoreAllMocks();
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
      useAiCategorization: true,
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
    expect(service.categorizeTransactionWithGemini).toHaveBeenCalledTimes(1);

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

  it('should reject concurrent duplicate transactions without failing the import', async () => {
    mockPrisma.account.findFirst.mockResolvedValue({
      id: 'account-1',
    });

    mockPrisma.userCategoryCorrection.findMany.mockResolvedValue([]);

    mockPrisma.transaction.findUnique.mockResolvedValue(null);

    jest
      .spyOn(service, 'categorizeTransactionWithGemini')
      .mockResolvedValue(['Food', 'Groceries']);

    mockPrisma.transaction.create
      .mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '7.0.0',
        }),
      )
      .mockResolvedValueOnce({});

    const result = await service.createBulkTransactions('user-1', 'account-1', {
      useAiCategorization: true,
      transactions: [
        {
          description: 'Tim Hortons',
          amount: 5,
          transactionType: 'EXPENSE',
        },
        {
          description: 'Sobeys',
          amount: 45,
          transactionType: 'EXPENSE',
        },
      ],
    });

    expect(result.succeeded).toBe(1);
    expect(result.rejected).toBe(1);
    expect(mockPrisma.transaction.create).toHaveBeenCalledTimes(2);
  });

  it('should propagate unexpected database errors', async () => {
    mockPrisma.account.findFirst.mockResolvedValue({
      id: 'account-1',
    });

    mockPrisma.userCategoryCorrection.findMany.mockResolvedValue([]);

    mockPrisma.transaction.findUnique.mockResolvedValue(null);

    jest
      .spyOn(service, 'categorizeTransactionWithGemini')
      .mockResolvedValue(['Food']);

    mockPrisma.transaction.create.mockRejectedValue(
      new Error('Database unavailable'),
    );

    await expect(
      service.createBulkTransactions('user-1', 'account-1', {
        useAiCategorization: true,
        transactions: [
          {
            description: 'Tim Hortons',
            amount: 5,
            transactionType: 'EXPENSE',
          },
        ],
      }),
    ).rejects.toThrow('Database unavailable');
  });

  it.each([
    { serverFlag: undefined, optIn: true },
    { serverFlag: 'false', optIn: true },
    { serverFlag: 'true', optIn: undefined },
    { serverFlag: 'true', optIn: false },
  ])(
    'should use local categorization with server flag $serverFlag and opt-in $optIn',
    async ({ serverFlag, optIn }) => {
      if (serverFlag === undefined) {
        delete process.env.ENABLE_GEMINI_CATEGORIZATION;
      } else {
        process.env.ENABLE_GEMINI_CATEGORIZATION = serverFlag;
      }

      mockPrisma.account.findFirst.mockResolvedValue({ id: 'account-1' });
      mockPrisma.userCategoryCorrection.findMany.mockResolvedValue([
        { merchantPattern: 'netflix', category: 'Entertainment' },
      ]);
      mockPrisma.transaction.findUnique.mockResolvedValue(null);
      mockPrisma.transaction.create.mockResolvedValue({});

      const geminiSpy = jest
        .spyOn(service, 'categorizeTransactionWithGemini')
        .mockResolvedValue(['Shopping']);

      const result = await service.createBulkTransactions(
        'user-1',
        'account-1',
        {
          ...(optIn === undefined ? {} : { useAiCategorization: optIn }),
          transactions: [
            { description: 'Netflix', amount: 15, transactionType: 'EXPENSE' },
            {
              description: 'Tim Hortons',
              amount: 5,
              transactionType: 'EXPENSE',
            },
          ],
        },
      );

      expect(geminiSpy).not.toHaveBeenCalled();
      expect(GoogleGenerativeAI).not.toHaveBeenCalled();
      expect(result.succeeded).toBe(2);
      expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            description: 'Netflix',
            category: 'Entertainment',
          }),
        }),
      );
      expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            description: 'Tim Hortons',
            category: 'Food',
          }),
        }),
      );
    },
  );

  it('should use Gemini when the server enables it and the user opts in', async () => {
    mockPrisma.account.findFirst.mockResolvedValue({ id: 'account-1' });
    mockPrisma.userCategoryCorrection.findMany.mockResolvedValue([]);
    mockPrisma.transaction.findUnique.mockResolvedValue(null);
    mockPrisma.transaction.create.mockResolvedValue({});

    const geminiSpy = jest
      .spyOn(service, 'categorizeTransactionWithGemini')
      .mockResolvedValue(['Shopping']);

    const transactions = [
      {
        description: 'Sample merchant',
        amount: 5,
        transactionType: 'EXPENSE' as const,
      },
    ];

    const result = await service.createBulkTransactions('user-1', 'account-1', {
      useAiCategorization: true,
      transactions,
    });

    expect(geminiSpy).toHaveBeenCalledWith('user-1', 'account-1', {
      transactions,
    });
    expect(result.succeeded).toBe(1);
    expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ category: 'Shopping' }),
      }),
    );
  });

  it('should prevent direct Gemini calls when the server flag is disabled', async () => {
    delete process.env.ENABLE_GEMINI_CATEGORIZATION;

    await expect(
      service.categorizeTransactionWithGemini('user-1', 'account-1', {
        transactions: [
          {
            description: 'Sample merchant',
            amount: 5,
            transactionType: 'EXPENSE',
          },
        ],
      }),
    ).rejects.toThrow('Gemini categorization is disabled');

    expect(GoogleGenerativeAI).not.toHaveBeenCalled();
  });

  it.each([
    ['invalid JSON', 'not json'],
    ['invalid structure', '{"category":"Food"}'],
    ['too few categories', '[]'],
    ['too many categories', '["Food","Shopping"]'],
  ])('should reject Gemini responses with %s', async (_, response) => {
    mockPrisma.account.findFirst.mockResolvedValue({
      id: 'account-1',
    });

    jest.mocked(GoogleGenerativeAI).mockImplementation(
      () =>
        ({
          getGenerativeModel: jest.fn().mockReturnValue({
            generateContent: jest.fn().mockResolvedValue({
              response: {
                text: () => response,
              },
            }),
          }),
        }) as unknown as GoogleGenerativeAI,
    );

    await expect(
      service.categorizeTransactionWithGemini('user-1', 'account-1', {
        transactions: [
          {
            description: 'Tim Hortons',
            transactionType: 'EXPENSE',
            amount: 5,
          },
        ],
      }),
    ).rejects.toThrow();
  });

  it.each([
    ['Shopping', 'Shopping'],
    ['InvalidCategory', 'Food'],
    ['Salary', 'Food'],
    [123, 'Food'],
  ])(
    'should handle Gemini category %s correctly',
    async (category, expected) => {
      mockPrisma.account.findFirst.mockResolvedValue({
        id: 'account-1',
      });

      jest.mocked(GoogleGenerativeAI).mockImplementation(
        () =>
          ({
            getGenerativeModel: jest.fn().mockReturnValue({
              generateContent: jest.fn().mockResolvedValue({
                response: {
                  text: () => JSON.stringify([category]),
                },
              }),
            }),
          }) as unknown as GoogleGenerativeAI,
      );

      const result = await service.categorizeTransactionWithGemini(
        'user-1',
        'account-1',
        {
          transactions: [
            {
              description: 'Tim Hortons',
              transactionType: 'EXPENSE',
              amount: 6,
            },
          ],
        },
      );

      expect(result).toEqual([expected]);
    },
  );
});
