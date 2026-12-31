import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { CreateTransactionDto } from './dto/createtransaction.dto';
import {
  incomeCategoryKeywords,
  expenseCategoryKeywords,
} from '../data/category_keywords';
import { CreateBulkTransactionDto } from './dto/createbulktransaction.dto';
import * as crypto from 'crypto';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { CategorizeTransactionGeminiDto } from './dto/categorizeTransactionGemini.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, accountId: string, dto: CreateTransactionDto) {
    const correctAccount = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!correctAccount) {
      throw new UnauthorizedException('Not Authorized');
    }

    const transaction = await this.prisma.transaction.create({
      data: {
        description: dto.description,
        transactionType: dto.transactionType,
        amount: dto.amount,
        category:
          !dto.category || dto.category === 'Uncategorized'
            ? this.categorizeTransaction(
                dto.description ?? '',
                dto.transactionType,
              )
            : dto.category,
        accountId: accountId,
        ...(dto.createdAt && { createdAt: new Date(dto.createdAt) }),
      },
    });

    return {
      message: 'Transaction created succesfully ',
      transaction: transaction.description,
    };
  }

  async createBulkTransactions(
    userId: string,
    accountId: string,
    dto: CreateBulkTransactionDto,
  ) {
    const correctAccount = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!correctAccount) {
      throw new UnauthorizedException('Not Authorized');
    }

    const userCorrections = await this.prisma.userCategoryCorrection.findMany({
      where: { userId },
    });

    const correctionMap = new Map<string, string>();
    for (const correction of userCorrections) {
      correctionMap.set(correction.merchantPattern, correction.category);
    }

    const needsGemini: { index: number; transaction: CreateTransactionDto }[] =
      [];

    dto.transactions.forEach((t, index) => {
      const pattern = this.extractMerchantPattern(t.description ?? '');
      if (!correctionMap.has(pattern)) {
        needsGemini.push({ index, transaction: t });
      }
    });

    let geminiCategories: string[] = [];

    const aiEnabled =
      process.env.ENABLE_GEMINI_CATEGORIZATION === 'true' &&
      dto.useAiCategorization === true;

    if (aiEnabled) {
      try {
        const GEMINI_BATCH_SIZE = 100;
        const geminiResults: string[] = [];

        for (let i = 0; i < needsGemini.length; i += GEMINI_BATCH_SIZE) {
          const batch = needsGemini.slice(i, i + GEMINI_BATCH_SIZE);
          const batchTransactions = batch.map((item) => item.transaction);
          const batchCategories = await this.categorizeTransactionWithGemini(
            userId,
            accountId,
            { transactions: batchTransactions },
          );
          geminiResults.push(...batchCategories);
        }

        geminiCategories = geminiResults;
      } catch {
        geminiCategories = needsGemini.map(({ transaction }) =>
          this.categorizeTransaction(
            transaction.description ?? '',
            transaction.transactionType,
          ),
        );
      }
    }

    let succeeded = 0;
    let rejected = 0;
    for (let i = 0; i < dto.transactions.length; i++) {
      const transaction = dto.transactions[i];

      const hash = crypto
        .createHash('md5')
        .update(
          `${transaction.description}-${transaction.amount}-${transaction.createdAt}`,
        )
        .digest('hex');

      const existing = await this.prisma.transaction.findUnique({
        where: {
          accountId_transactionHash: {
            accountId,
            transactionHash: hash,
          },
        },
      });

      if (existing) {
        rejected++;
        continue;
      }

      const pattern = this.extractMerchantPattern(
        transaction.description ?? '',
      );
      const geminiIndex = needsGemini.findIndex((n) => n.index === i);

      const category =
        correctionMap.get(pattern) ??
        geminiCategories[geminiIndex] ??
        this.categorizeTransaction(
          transaction.description ?? '',
          transaction.transactionType,
        );

      try {
        await this.prisma.transaction.create({
          data: {
            description: transaction.description,
            transactionType: transaction.transactionType,
            amount: transaction.amount,
            category,
            accountId,
            ...(transaction.createdAt && {
              createdAt: new Date(transaction.createdAt),
            }),
            transactionHash: hash,
          },
        });

        succeeded++;
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          rejected++;
          continue;
        }

        throw error;
      }
    }

    return { message: 'Bulk import complete', succeeded, rejected };
  }

  async getAllTransactions(
    userId: string,
    page: number = 1,
    limit: number = 20,
    accountId?: string,
    transactionType?: 'INCOME' | 'EXPENSE',
    category?: string,
    search?: string,
    startDate?: string,
    endDate?: string,
  ) {
    const skip = (page - 1) * limit;
    const where = {
      account: { userId },
      ...(accountId && { accountId }),
      ...(transactionType && { transactionType }),
      ...(category && { category }),
      ...(search && {
        description: { contains: search, mode: 'insensitive' as const },
      }),
      ...((startDate || endDate) && {
        createdAt: {
          ...(startDate && { gte: new Date(startDate) }),
          ...(endDate && { lte: new Date(endDate) }),
        },
      }),
    };

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      transactions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
  async getTransactionsByAccount(
    userId: string,
    accountId: string,
    limit: number = 20,
  ) {
    const transactions = await this.prisma.transaction.findMany({
      where: { account: { userId: userId }, accountId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return { transactions };
  }

  async getTransaction(userId: string, id: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { account: { userId }, id },
    });

    if (!transaction) {
      throw new UnauthorizedException('Not Authorized');
    }

    return { transaction };
  }

  async getTransactionCategories(userId: string) {
    const categories = await this.prisma.transaction.findMany({
      where: { account: { userId } },
      select: { category: true },
      distinct: ['category'],
    });

    return {
      categories: categories
        .map((category) => category.category)
        .filter(Boolean),
    };
  }

  categorizeTransaction = (
    description: string,
    transactionType: 'INCOME' | 'EXPENSE',
  ): string => {
    const upper = description.toUpperCase();
    const keywords =
      transactionType === 'INCOME'
        ? incomeCategoryKeywords
        : expenseCategoryKeywords;

    for (const [category, keywordList] of Object.entries(keywords)) {
      if (keywordList.some((keyword) => upper.includes(keyword))) {
        return category;
      }
    }

    return 'Uncategorized';
  };

  async updateCategory(userId: string, id: string, category: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { account: { userId }, id },
    });

    if (!transaction) throw new UnauthorizedException('Not Authorized');

    const merchantPattern = this.extractMerchantPattern(
      transaction.description ?? '',
    );

    await this.prisma.userCategoryCorrection.upsert({
      where: { userId_merchantPattern: { userId, merchantPattern } },
      update: { category },
      create: { userId, merchantPattern, category },
    });

    return await this.prisma.transaction.update({
      where: { id },
      data: { category },
    });
  }
  async categorizeTransactionWithGemini(
    userId: string,
    accountId: string,
    dto: CategorizeTransactionGeminiDto,
  ) {
    if (process.env.ENABLE_GEMINI_CATEGORIZATION !== 'true') {
      throw new Error('Gemini categorization is disabled');
    }

    const correctAccount = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!correctAccount) {
      throw new UnauthorizedException('Not Authorized');
    }
    const expenseCategories = [
      ...Object.keys(expenseCategoryKeywords).filter(
        (category) => category !== 'Income',
      ),
      'Transfer Sent',
      'Uncategorized',
    ];
    const incomeCategories = Object.keys(incomeCategoryKeywords);

    const transactions = dto.transactions
      .map(
        (transaction, index) =>
          `${index + 1}. "${transaction.description}" (${transaction.transactionType})`,
      )
      .join('\n');
    const genAi = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAi.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

    const prompt = `You are categorizing bank transactions for a personal finance app.

Categorize each transaction into exactly one category.

For EXPENSE transactions use only: ${expenseCategories.join(', ')}
For INCOME transactions use only: ${incomeCategories.join(', ')}, Freelance, Refund, Other Income


- "uber canada/ube" or "uber canada/ubereats" → Food (not Transport)
- "uber ride" or "uber trip" or "lyft" → Transport
- "eldorado" or "eldorado.gg" or "eldorado market" → Entertainment (it is a gaming marketplace)
- "e-transfer request fulfilled" → this means YOU fulfilled someone's request = you sent money = EXPENSE, categorize based on context
- "e-transfer sent" → outgoing payment, categorize as Transfer Sent under expenses
- "e-transfer received" or "e-transfer request received" → incoming money = INCOME → Transfer Received
- Never assign expense categories to INCOME transactions
- Never assign income categories to EXPENSE transactions
- For "apple.com/bill" make your best guess between Entertainment and Bills & Utilities based on typical Apple services
- If genuinely unsure, use Uncategorized

Return ONLY a JSON array of strings in the same order as the input. No explanation, no markdown, just the array.

Transactions:
${transactions}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json|```/g, '').trim();
    const categories: unknown = JSON.parse(clean);

    if (
      !Array.isArray(categories) ||
      categories.length !== dto.transactions.length
    ) {
      throw new Error('Invalid Gemini response structure');
    }

    const allowedExpenseCategories = new Set([
      ...expenseCategories.filter((category) => category !== 'Income'),
      'Transfer Sent',
      'Uncategorized',
    ]);

    const allowedIncomeCategories = new Set([
      ...incomeCategories,
      'Freelance',
      'Refund',
      'Other Income',
      'Uncategorized',
    ]);

    return categories.map((category, index) => {
      const transaction = dto.transactions[index];

      const allowedCategories =
        transaction.transactionType === 'INCOME'
          ? allowedIncomeCategories
          : allowedExpenseCategories;

      if (typeof category !== 'string' || !allowedCategories.has(category)) {
        return this.categorizeTransaction(
          transaction.description ?? '',
          transaction.transactionType,
        );
      }

      return category;
    });
  }

  extractMerchantPattern(description: string): string {
    return description
      .replace(
        /^(visa debit purchase|contactless interac purchase|online banking transfer|interac purchase|visa debit correction|visa debit reversal|pos purchase|online purchase|recurring pymnt)\s*[-–]\s*\d+\s*/i,
        '',
      )
      .trim()
      .toLowerCase();
  }
}
