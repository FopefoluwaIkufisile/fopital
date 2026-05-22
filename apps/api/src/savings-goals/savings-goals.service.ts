import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSavingsGoalsDto } from './dto/createsavingsgoals.dto';
import { UpdateSavingsGoalsDto } from './dto/updatesavingsgoals.dto';

@Injectable()
export class SavingsGoalsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSavingGoal(
    userId: string,
    dto: CreateSavingsGoalsDto,
    accountId?: string,
  ) {
    if (accountId) {
      const correctAccount = await this.prisma.account.findFirst({
        where: { userId, id: accountId },
      });

      if (!correctAccount) {
        throw new UnauthorizedException('Invalid Request');
      }

      const savingsGoal = await this.prisma.savingsGoal.create({
        data: {
          userId,
          accountId: accountId,
          savingGoalName: dto.savingGoalName,
          currentAmount: dto.currentAmount,
          targetAmount: dto.targetAmount,
          deadline: new Date(dto.deadline),
        },
      });

      return { message: 'Savings goal created successfully', savingsGoal };
    }

    const savingsGoal = await this.prisma.savingsGoal.create({
      data: {
        userId,
        savingGoalName: dto.savingGoalName,
        currentAmount: dto.currentAmount,
        targetAmount: dto.targetAmount,
        deadline: new Date(dto.deadline),
      },
    });

    return { message: 'Savings goal created successfully', savingsGoal };
  }

  async getAllSavingsGoalsForUser(userId: string) {
    const savingsGoal = await this.prisma.savingsGoal.findMany({
      where: { userId },
    });

    return { savingsGoal };
  }

  async getAllSavingsGoalsForAccount(userId: string, accountId: string) {
    const savingsGoal = await this.prisma.savingsGoal.findMany({
      where: { userId, accountId },
    });

    return { savingsGoal };
  }

  async getSpecificSavingsGoal(userId: string, id: string) {
    const savingsGoal = await this.prisma.savingsGoal.findFirst({
      where: { userId, id },
    });

    if (!savingsGoal) {
      throw new UnauthorizedException(
        'Savings goal does not exist or invalid request',
      );
    }

    return { savingsGoal };
  }

  async updateSpecificSavingsGoal(
    userId: string,
    id: string,
    dto: UpdateSavingsGoalsDto,
  ) {
    const savingsGoal = await this.prisma.savingsGoal.findFirst({
      where: { userId, id },
    });

    if (!savingsGoal) {
      throw new UnauthorizedException(
        'Savings Goal does not exists or Invalid request',
      );
    }

    const newSavingsGoal = await this.prisma.savingsGoal.update({
      where: { id },
      data: {
        ...(dto.savingGoalName && { savingGoalName: dto.savingGoalName }),
        ...(dto.currentAmount && { currentAmount: dto.currentAmount }),
        ...(dto.targetAmount && { targetAmount: dto.targetAmount }),
        ...(dto.deadline && { deadline: new Date(dto.deadline) }),
      },
    });

    return {
      message: 'Updated Savings Goal Successfully',
      savingsGoal: newSavingsGoal,
    };
  }

  async deleteSpecificSavingsGoal(userId: string, id: string) {
    const savingsGoal = await this.prisma.savingsGoal.findFirst({
      where: { userId, id },
    });

    if (!savingsGoal) {
      throw new ForbiddenException(
        'Savings Goal does not exists or invalid request',
      );
    }

    await this.prisma.savingsGoal.delete({ where: { id } });

    return { message: 'Deleted SavingsGoal Successfully' };
  }
}
