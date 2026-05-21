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
}
