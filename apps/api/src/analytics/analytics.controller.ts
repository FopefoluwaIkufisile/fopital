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

@Throttle({ default: { limit: 30, ttl: 60000 } })
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/netWorth')
  async getNetWorth(@Request() req: RequestWithUser) {
    return this.analyticsService.getNetWorth(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/incomeAndExpense')
  async getAllIncomeAndExpense(
    @Request() req: RequestWithUser,
    @Query('month') month: string,
    @Query('year') year: string,
  ) {
    return this.analyticsService.getAllIncomeandExpense(
      req.user.userId,
      parseInt(month),
      parseInt(year),
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/account/:id/incomeAndExpense')
  async getAccountIncomeAndExpense(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Query('month')
    month: string,
    @Query('year') year: string,
  ) {
    return this.analyticsService.getAccountIncomeandExpense(
      req.user.userId,
      id,
      parseInt(month),
      parseInt(year),
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/spendingByCategory')
  async getSpendingByCategory(
    @Request() req: RequestWithUser,
    @Query('month') month: string,
    @Query('year') year: string,
  ) {
    return this.analyticsService.getAllSpendingByCategory(
      req.user.userId,
      parseInt(month),
      parseInt(year),
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('account/:id/spendingByCategory')
  async getAccountSpendingByCategory(
    @Request() req: RequestWithUser,
    @Param('id') accountId: string,
    @Query('month') month: string,
    @Query('year') year: string,
  ) {
    return this.analyticsService.getAccountSpendingByCategory(
      req.user.userId,
      accountId,
      parseInt(month),
      parseInt(year),
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/monthlySpending')
  async getAllMonthlySpending(@Request() req: RequestWithUser) {
    return this.analyticsService.getMonthlySpendingOverTime(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('account/:id/monthlySpending')
  async getAccountMonthlySpending(
    @Request() req: RequestWithUser,
    @Param('id') accountId: string,
  ) {
    return this.analyticsService.getAccountMonthlySpendingOverTime(
      req.user.userId,
      accountId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/budgetProgress')
  async getBudgetProgress(@Request() req: RequestWithUser) {
    return this.analyticsService.getBudgetProgress(req.user.userId);
  }

  @ApiQuery({ name: 'accountId', required: false, type: String })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/pastMonthsIncomeAndExpense')
  async getPastMonthsIncomeAndExpense(
    @Request() req: RequestWithUser,
    @Query('accountId') accountId?: string,
  ) {
    return this.analyticsService.getPastMonthsIncomeAndExpense(
      req.user.userId,
      accountId,
    );
  }
}
