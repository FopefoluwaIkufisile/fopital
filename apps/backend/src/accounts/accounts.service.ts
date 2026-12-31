import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaClientKnownRequestError } from '../generated/prisma/internal/prismaNamespace';
import { CreateAccountDto } from './dto/createaccount.dto';
import { UpdateAccountDto } from './dto/updateaccount.dto';

const publicAccountSelect = {
  id: true,
  userId: true,
  accountName: true,
  balance: true,
  createdAt: true,
} as const;
@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async createAccount(userId: string, dto: CreateAccountDto) {
    const exists = await this.prisma.account.findUnique({
      where: { userId_accountName: { userId, accountName: dto.accountName } },
    });

    if (exists) {
      throw new ConflictException('Account already exists');
    }

    const account = await this.prisma.account.create({
      data: { userId, accountName: dto.accountName, balance: dto.balance },
    });

    return {
      message: 'Account Created Succesfully',
      accountName: account.accountName,
    };
  }

  async getAllAccounts(userId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: publicAccountSelect,
    });

    return { accounts };
  }

  async getAccount(userId: string, id: string) {
    const belongsToUser = await this.prisma.account.findFirst({
      where: { userId, id },
      select: {
        ...publicAccountSelect,
        plaidAccessToken: true,
        plaidAccountId: true,
      },
    });

    if (!belongsToUser) {
      throw new UnauthorizedException('Not Allowed');
    }

    const { plaidAccessToken, plaidAccountId, ...account } = belongsToUser;
    return {
      account: { ...account, isLinked: Boolean(plaidAccessToken && plaidAccountId) },
    };
  }

  async updateAccount(userId: string, id: string, dto: UpdateAccountDto) {
    const accountExists = await this.prisma.account.findFirst({
      where: { userId, id },
    });

    if (!accountExists) {
      throw new UnauthorizedException('Not Allowed');
    }

    const updated = await this.prisma.account.update({
      where: { id, userId },
      data: {
        ...(dto.accountName !== undefined && {
          accountName: dto.accountName,
        }),
        ...(dto.balance !== undefined && {
          balance: dto.balance,
        }),
      },
      select: publicAccountSelect,
    });

    return { message: 'Account Updated Successfully', account: updated };
  }

  async deleteAccount(userId: string, id: string, force: boolean) {
    const accountExists = await this.prisma.account.findFirst({
      where: { userId, id },
    });

    if (!accountExists) {
      throw new NotFoundException('Account not found');
    }
    if (force) {
      await this.prisma.transaction.deleteMany({ where: { accountId: id } });
    }

    try {
      await this.prisma.account.delete({ where: { id } });
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code === 'P2003') {
        throw new BadRequestException(
          'Cannot delete account with existing transactions',
        );
      }
      throw e;
    }

    return { message: 'Account deleted Successfully' };
  }
}
