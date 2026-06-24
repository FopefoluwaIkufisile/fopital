import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/client';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getNetWorth(userId: string) {
    const netWorth = await this.prisma.account.aggregate({
      where: { userId },
      _sum: { balance: true },
    });

    return { netWorth: netWorth._sum.balance ?? 0 };
  }

  async getAllIncomeandExpense(userId: string, month: number, year: number) {
    const monthNum = Number(month);
    const yearNum = Number(year);

    if (isNaN(monthNum) || isNaN(yearNum)) {
      throw new BadRequestException(`Invalid month or year `);
    }
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const incomeSum = await this.prisma.transaction.aggregate({
      where: {
        account: { userId },
        transactionType: 'INCOME',
        createdAt: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
    });
    const expenseSum = await this.prisma.transaction.aggregate({
      where: {
        account: { userId },
        transactionType: 'EXPENSE',
        createdAt: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
    });

    return { incomeSum, expenseSum };
  }

  async getAccountIncomeandExpense(
    userId: string,
    accountId: string,
    month: number,
    year: number,
  ) {
    const hasAccess = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!hasAccess) {
      throw new UnauthorizedException('Not allowed!');
    }
    const monthNum = Number(month);
    const yearNum = Number(year);

    if (isNaN(monthNum) || isNaN(yearNum)) {
      throw new BadRequestException(`Invalid month or year `);
    }
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const incomeSum = await this.prisma.transaction.aggregate({
      where: {
        accountId,
        transactionType: 'INCOME',
        createdAt: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
    });
    const expenseSum = await this.prisma.transaction.aggregate({
      where: {
        accountId,
        transactionType: 'EXPENSE',
        createdAt: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
    });

    return { incomeSum, expenseSum };
  }

  async getAllSpendingByCategory(userId: string, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const categories = await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        account: { userId },
        transactionType: 'EXPENSE',
        createdAt: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
    });

    return { categories };
  }
  async getAccountSpendingByCategory(
    userId: string,
    accountId: string,
    month: number,
    year: number,
  ) {
    const hasAccess = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!hasAccess) {
      throw new UnauthorizedException('Not allowed!');
    }
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const categories = await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        accountId,
        transactionType: 'EXPENSE',
        createdAt: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
    });

    return { categories };
  }

  async getMonthlySpendingOverTime(userId: string) {
    const results: {
      month: number;
      year: number;
      expenses: number | string | Decimal;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);

      const expenses = await this.prisma.transaction.aggregate({
        where: {
          account: { userId },
          transactionType: 'EXPENSE',
          createdAt: { gte: startDate, lte: endDate },
        },
        _sum: { amount: true },
      });

      results.push({ month, year, expenses: expenses._sum.amount ?? 0 });
    }

    return results;
  }
  async getAccountMonthlySpendingOverTime(userId: string, accountId: string) {
    const hasAccess = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!hasAccess) {
      throw new UnauthorizedException('Not allowed!');
    }
    const results: {
      month: number;
      year: number;
      expenses: number | string | Decimal;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);

      const expenses = await this.prisma.transaction.aggregate({
        where: {
          accountId,
          transactionType: 'EXPENSE',
          createdAt: { gte: startDate, lte: endDate },
        },
        _sum: { amount: true },
      });

      results.push({ month, year, expenses: expenses._sum.amount ?? 0 });
    }

    return results;
  }

  async getBudgetProgress(userId: string) {
    const budgets = await this.prisma.budget.findMany({
      where: { userId },
    });

    const results = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await this.prisma.transaction.aggregate({
          where: {
            account: { userId },
            category: budget.category,
            transactionType: 'EXPENSE',
            createdAt: { gte: budget.startAt, lte: budget.endAt },
          },
          _sum: { amount: true },
        });

        return {
          category: budget.category,
          limit: budget.amount,
          spent: spent._sum.amount ?? 0,
          remaining: Number(budget.amount) - Number(spent._sum.amount ?? 0),
        };
      }),
    );

    return { results };
  }

  async getPastMonthsIncomeAndExpense(userId: string, accountId?: string) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        account: { userId },
        createdAt: { gte: sixMonthsAgo },
        ...(accountId && { accountId }),
      },
      select: {
        amount: true,
        transactionType: true,
        createdAt: true,
      },
    });

    const monthlyMap = new Map<
      string,
      { month: number; year: number; income: number; expense: number }
    >();

    transactions.forEach((transaction) => {
      const month = transaction.createdAt.getMonth() + 1;
      const year = transaction.createdAt.getFullYear();

      const key = `${year}-${month}`;

      if (!monthlyMap.has(key)) {
        monthlyMap.set(key, { month, year, income: 0, expense: 0 });
      }

      const entry = monthlyMap.get(key)!;

      if (transaction.transactionType === 'INCOME') {
        entry.income += Number(transaction.amount);
      } else {
        entry.expense += Number(transaction.amount);
      }
    });

    return Array.from(monthlyMap.values()).sort((a, b) =>
      a.year !== b.year ? a.year - b.year : a.month - b.month,
    );
  }

  async getMonthOverMonthCategoryComparison() {}
}
