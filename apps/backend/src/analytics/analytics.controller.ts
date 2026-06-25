import {
  Controller,
  Get,
  UseGuards,
  Request,
  Query,
  Param,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { Throttle } from '@nestjs/throttler';

interface RequestWithUser extends Request {
  user: { userId: string; email: string };
}
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 30, ttl: 60000 } })
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('/netWorth')
  async getNetWorth(@Request() req: RequestWithUser) {
    return this.analyticsService.getNetWorth(req.user.userId);
  }

  @ApiQuery({ name: 'accountId', required: false, type: String })
  @Get('/incomeAndExpense')
  async getIncomeAndExpense(
    @Request() req: RequestWithUser,
    @Query('month') month: string,
    @Query('year') year: string,
    @Query('accountId') accountId?: string,
  ) {
    return this.analyticsService.getIncomeandExpense(
      req.user.userId,
      parseInt(month),
      parseInt(year),
      accountId,
    );
  }

  @ApiQuery({ name: 'accountId', required: false, type: String })
  @Get('/spendingByCategory')
  async getSpendingByCategory(
    @Request() req: RequestWithUser,
    @Query('month') month: string,
    @Query('year') year: string,
    @Query('accountId') accountId?: string,
  ) {
    return this.analyticsService.getSpendingByCategory(
      req.user.userId,
      parseInt(month),
      parseInt(year),
      accountId,
    );
  }
  @ApiQuery({ name: 'accountId', required: false, type: String })
  @ApiQuery({ name: 'year', required: false, type: String })
  @Get('/monthlySpending')
  async getMonthlySpending(
    @Request() req: RequestWithUser,
    @Query('accountId') accountId?: string,
    @Query('year') year?: string,
  ) {
    return this.analyticsService.getMonthlySpendingOverTime(
      req.user.userId,
      accountId,
      year ? parseInt(year) : undefined,
    );
  }

  @Get('/budgetProgress')
  async getBudgetProgress(@Request() req: RequestWithUser) {
    return this.analyticsService.getBudgetProgress(req.user.userId);
  }

  @ApiQuery({ name: 'accountId', required: false, type: String })
  @ApiQuery({ name: 'year', required: false, type: String })
  @Get('/pastMonthsIncomeAndExpense')
  async getPastMonthsIncomeAndExpense(
    @Request() req: RequestWithUser,
    @Query('accountId') accountId?: string,
    @Query('year') year?: string,
  ) {
    return this.analyticsService.getPastMonthsIncomeAndExpense(
      req.user.userId,
      accountId,
      year ? parseInt(year) : undefined,
    );
  }
  @ApiQuery({ name: 'accountId', required: false, type: String })
  @ApiQuery({ name: 'year', required: false, type: String })
  @ApiQuery({ name: 'month', required: false, type: String })
  @Get('/monthByMonthCategory')
  async getMonthsbyMonthCategories(
    @Request() req: RequestWithUser,
    @Query('accountId') accountId?: string,
    @Query('year') year?: string,
    @Query('month') month?: string,
  ) {
    return this.analyticsService.getMonthOverMonthCategoryComparison(
      req.user.userId,
      accountId,
      month ? parseInt(month) : undefined,
      year ? parseInt(year) : undefined,
    );
  }
}
