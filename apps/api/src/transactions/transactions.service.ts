import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/createtransaction.dto';
import { categoryKeywords } from '../data/category_keywords';
import { CreateBulkTransactionDto } from './dto/createbulktransaction.dto';
import * as crypto from 'crypto';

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
            ? this.categorizeTransaction(dto.description ?? '')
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

    let succeeded = 0;

    for (const transaction of dto.transactions) {
      const hash = crypto
        .createHash('md5')
        .update(
          `${transaction.description}-${transaction.amount}-${transaction.createdAt}`,
        )
        .digest('hex');

      const existing = await this.prisma.transaction.findUnique({
        where: { transactionHash: hash },
      });

      if (existing) continue;

      await this.prisma.transaction.create({
        data: {
          description: transaction.description,
          transactionType: transaction.transactionType,
          amount: transaction.amount,
          category:
            !transaction.category || transaction.category === 'Uncategorized'
              ? this.categorizeTransaction(transaction.description ?? '')
              : transaction.category,
          accountId,
          ...(transaction.createdAt && {
            createdAt: new Date(transaction.createdAt),
          }),
          transactionHash: hash,
        },
      });
      succeeded++;
    }

    return { message: 'Bulk import complete', succeeded };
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

  categorizeTransaction = (description: string): string => {
    console.log('categorizing:', description);
    const upper = description.toUpperCase();

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some((keyword) => upper.includes(keyword))) {
        console.log(
          `category: ${category}, description: ${upper}, due to keyword ${keywords.find((keyword) => upper.includes(keyword))}`,
        );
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

    return this.prisma.transaction.update({
      where: { id },
      data: { category },
    });
  }
}
