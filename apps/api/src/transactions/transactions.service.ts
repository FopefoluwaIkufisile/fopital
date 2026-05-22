import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/createtransaction.dto';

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
        category: dto.category,
        accountId: accountId,
      },
    });

    return {
      message: 'Transaction created succesfully ',
      transaction: transaction.description,
    };
  }

  async getAllTransactions(userId: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: { account: { userId: userId } },
    });

    return { transactions };
  }
  async getTransactionsByAccount(userId: string, accountId: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: { account: { userId: userId }, accountId },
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
}
