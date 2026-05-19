import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaClientKnownRequestError } from '../generated/prisma/internal/prismaNamespace';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async createAccount(userId: string, accountName: string, balance?: number) {
    const exists = await this.prisma.account.findUnique({
      where: { userId_accountName: { userId, accountName } },
    });

    if (exists) {
      throw new ConflictException('Account already exists');
    }

    const account = await this.prisma.account.create({
      data: { userId, accountName, balance },
    });

    return {
      message: 'Account Created Succesfully',
      accountName: account.accountName,
    };
  }

  async getAllAccounts(userId: string) {
    const accounts = await this.prisma.account.findMany({ where: { userId } });

    return { accounts: accounts };
  }

  async getAccount(userId: string, id: string) {
    const belongsToUser = await this.prisma.account.findFirst({
      where: { userId, id },
    });

    if (!belongsToUser) {
      throw new UnauthorizedException('Not Allowed');
    }

    return { account: belongsToUser };
  }

  async updateAccount(
    userId: string,
    id: string,
    accountName?: string,
    balance?: number,
  ) {
    const accountExists = await this.prisma.account.findFirst({
      where: { userId, id },
    });

    if (!accountExists) {
      throw new UnauthorizedException('Not Allowed');
    }

    const updated = await this.prisma.account.update({
      where: { id },
      data: {
        ...(accountName && { accountName }),
        ...(balance && { balance }),
      },
    });

    return { message: 'Account Updated Successfully', account: updated };
  }

  async deleteAccount(userId: string, id: string) {
    const accountExists = await this.prisma.account.findFirst({
      where: { userId, id },
    });

    if (!accountExists) {
      throw new NotFoundException(
        'User does not have the permission to do this',
      );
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
