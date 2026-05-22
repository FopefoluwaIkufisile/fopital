import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBudgetDto } from './dto/createbudget.dto';
import { UpdateBudgetDto } from './dto/updatebudget.dto';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async createBudget(userId: string, dto: CreateBudgetDto) {
    const startAtToDate = new Date(dto.startAt);
    const endAtToDate = new Date(dto.endAt);
    if (startAtToDate >= endAtToDate) {
      throw new ForbiddenException(
        'Start Date must differ and be lesser than End Date',
      );
    }
    const budgetExists = await this.prisma.budget.findFirst({
      where: {
        userId,
        category: dto.category,
        startAt: { lte: endAtToDate },
        endAt: { gte: startAtToDate },
      },
    });

    if (budgetExists) {
      throw new ConflictException(
        'Budget already exists or is invalid. Tip: do not create two budgets where the timelines overlap',
      );
    }

    const budget = await this.prisma.budget.create({
      data: {
        userId: userId,
        category: dto.category,
        amount: dto.amount,
        startAt: startAtToDate,
        endAt: endAtToDate,
      },
    });

    return { message: 'Budget successfully created', budget: budget };
  }

  async getAllBudgets(userId: string) {
    const budgets = await this.prisma.budget.findMany({ where: { userId } });

    return { budgets };
  }

  async getSpecificBudget(userId: string, id: string) {
    const budget = await this.prisma.budget.findFirst({
      where: { userId, id },
    });

    if (!budget) {
      throw new ForbiddenException('Budget does not exists or invalid request');
    }

    return { budget };
  }

  async updateSpecificBudget(userId: string, id: string, dto: UpdateBudgetDto) {
    const budget = await this.prisma.budget.findFirst({
      where: { userId, id },
    });

    if (!budget) {
      throw new ForbiddenException('Budget does not exists or Invalid request');
    }

    const newBudget = await this.prisma.budget.update({
      where: { id },
      data: {
        ...(dto.category && { category: dto.category }),
        ...(dto.amount && { amount: dto.amount }),
        ...(dto.startAt && { startAt: new Date(dto.startAt) }),
        ...(dto.endAt && { endAt: new Date(dto.endAt) }),
      },
    });

    return { message: 'Updated Budget Successfully', budget: newBudget };
  }

  async deleteSpecificBudget(userId: string, id: string) {
    const budget = await this.prisma.budget.findFirst({
      where: { userId, id },
    });

    if (!budget) {
      throw new ForbiddenException('Budget does not exists or invalid request');
    }

    await this.prisma.budget.delete({ where: { id } });

    return { message: 'Deleted Budget Successfully' };
  }
}
