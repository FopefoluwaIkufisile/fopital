import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/client';
import { TransactionsService } from '../transactions/transactions.service';
import { TransactionType } from '../generated/prisma/enums';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transaction: TransactionsService,
  ) {}

  async getNetWorth(userId: string) {
    const netWorth = await this.prisma.account.aggregate({
      where: { userId },
      _sum: { balance: true },
    });

    return { netWorth: netWorth._sum.balance ?? 0 };
  }

  async getIncomeandExpense(
    userId: string,
    month: number,
    year: number,
    accountId?: string,
  ) {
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
        ...(accountId && { accountId }),
      },
      _sum: { amount: true },
    });
    const expenseSum = await this.prisma.transaction.aggregate({
      where: {
        account: { userId },
        transactionType: 'EXPENSE',
        createdAt: { gte: startDate, lte: endDate },
        ...(accountId && { accountId }),
      },
      _sum: { amount: true },
    });

    return { incomeSum, expenseSum };
  }

  async getSpendingByCategory(
    userId: string,
    month: number,
    year: number,
    accountId?: string,
  ) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const categories = await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        account: { userId },
        transactionType: 'EXPENSE',
        createdAt: { gte: startDate, lte: endDate },
        ...(accountId && { accountId }),
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
    });

    return { categories };
  }

  async getMonthlySpendingOverTime(
    userId: string,
    accountId?: string,
    year?: number,
  ) {
    const results: {
      month: number;
      year: number;
      expenses: number | string | Decimal;
    }[] = [];

    if (year) {
      for (let month = 1; month <= 12; month++) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 1);

        const expenses = await this.prisma.transaction.aggregate({
          where: {
            account: { userId },
            transactionType: 'EXPENSE',
            createdAt: { gte: startDate, lte: endDate },
            ...(accountId && { accountId }),
          },
          _sum: { amount: true },
        });

        results.push({ month, year, expenses: expenses._sum.amount ?? 0 });
      }
    } else {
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
            ...(accountId && { accountId }),
          },
          _sum: { amount: true },
        });

        results.push({ month, year, expenses: expenses._sum.amount ?? 0 });
      }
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

  async getPastMonthsIncomeAndExpense(
    userId: string,
    accountId?: string,
    year?: number,
  ) {
    let transactions: {
      createdAt: Date;
      amount: Decimal;
      transactionType: TransactionType;
    }[];
    if (year) {
      const yearStart = new Date(year, 0, 1);
      const yearEnd = new Date(year, 11, 31, 23, 59, 59);

      transactions = await this.prisma.transaction.findMany({
        where: {
          account: { userId },
          createdAt: { gte: yearStart, lte: yearEnd },
          ...(accountId && { accountId }),
        },
        select: {
          amount: true,
          transactionType: true,
          createdAt: true,
        },
      });
    } else {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      transactions = await this.prisma.transaction.findMany({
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
    }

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

  async getMonthOverMonthCategoryComparison(
    userId: string,
    accountId?: string,
    month?: number,
    year?: number,
  ) {
    const now = new Date();
    const selectedMonth = month ?? now.getMonth() + 1;
    const selectedYear = year ?? now.getFullYear();

    const thisMonthStart = new Date(selectedYear, selectedMonth - 1, 1);
    const thisMonthEnd = new Date(selectedYear, selectedMonth, 0, 23, 59, 59);

    const lastMonthDate = new Date(selectedYear, selectedMonth - 2, 1);
    const lastMonthStart = new Date(
      lastMonthDate.getFullYear(),
      lastMonthDate.getMonth(),
      1,
    );
    const lastMonthEnd = new Date(
      lastMonthDate.getFullYear(),
      lastMonthDate.getMonth() + 1,
      0,
      23,
      59,
      59,
    );

    const thisMonthCategories = await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        account: { userId },
        transactionType: 'EXPENSE',
        createdAt: { gte: thisMonthStart, lte: thisMonthEnd },
        ...(accountId && { accountId }),
      },
      _sum: { amount: true },
    });

    const lastMonthCategories = await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        account: { userId },
        transactionType: 'EXPENSE',
        createdAt: { gte: lastMonthStart, lte: lastMonthEnd },
        ...(accountId && { accountId }),
      },
      _sum: { amount: true },
    });
    const allCategories = new Set([
      ...thisMonthCategories.map((t) => t.category),
      ...lastMonthCategories.map((t) => t.category),
    ]);

    return Array.from(allCategories)
      .map((category) => {
        const thisMonthAmount = Number(
          thisMonthCategories.find((t) => t.category === category)?._sum
            .amount ?? 0,
        );
        const lastMonthAmount = Number(
          lastMonthCategories.find((t) => t.category === category)?._sum
            .amount ?? 0,
        );

        const change =
          lastMonthAmount === 0
            ? 100
            : ((thisMonthAmount - lastMonthAmount) / lastMonthAmount) * 100;

        return {
          category,
          thisMonth: thisMonthAmount,
          lastMonth: lastMonthAmount,
          change: Math.round(change * 10) / 10,
        };
      })
      .sort((a, b) => b.thisMonth - a.thisMonth);
  }
}
