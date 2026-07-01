import {
  Controller,
  Request,
  Body,
  Param,
  Post,
  Patch,
  Get,
  Query,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { UseGuards } from '@nestjs/common';
import { CreateTransactionDto } from './dto/createtransaction.dto';
import { Throttle } from '@nestjs/throttler';
import { CreateBulkTransactionDto } from './dto/createbulktransaction.dto';

interface RequestWithUser {
  user: { userId: string; email: string };
}
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class TransactionsController {
  constructor(private readonly transactionsservice: TransactionsService) {}

  @Throttle({ default: { limit: 500, ttl: 60000 } })
  @Post('/accounts/:accountId/transactions')
  async createTransaction(
    @Request() req: RequestWithUser,
    @Body() body: CreateTransactionDto,
    @Param('accountId') accountId: string,
  ) {
    return this.transactionsservice.create(req.user.userId, accountId, body);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('/accounts/:accountId/transactions/bulk')
  async createBulkTransaction(
    @Request() req: RequestWithUser,
    @Body() body: CreateBulkTransactionDto,
    @Param('accountId') accountId: string,
  ) {
    return this.transactionsservice.createBulkTransactions(
      req.user.userId,
      accountId,
      body,
    );
  }

  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @ApiQuery({ name: 'page', required: false, type: String, example: '1' })
  @ApiQuery({ name: 'limit', required: false, type: String, example: '20' })
  @ApiQuery({ name: 'accountId', required: false, type: String })
  @ApiQuery({
    name: 'transactionType',
    required: false,
    enum: ['INCOME', 'EXPENSE'],
  })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @Get('/transactions')
  async getAllTransactions(
    @Request() req: RequestWithUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('accountId') accountId?: string,
    @Query('transactionType') transactionType?: 'INCOME' | 'EXPENSE',
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.transactionsservice.getAllTransactions(
      req.user.userId,
      parseInt(page ?? '1'),
      parseInt(limit ?? '20'),
      accountId,
      transactionType,
      category,
      search,
      startDate,
      endDate,
    );
  }

  @ApiQuery({ name: 'limit', required: false, type: String, example: '20' })
  @Get('/accounts/:accountId/transactions')
  async getAccountTransactions(
    @Request() req: RequestWithUser,
    @Param('accountId') accountId: string,
    @Query('limit') limit?: string,
  ) {
    return this.transactionsservice.getTransactionsByAccount(
      req.user.userId,
      accountId,
      parseInt(limit ?? '20'),
    );
  }

  @Get('/transactions/:id')
  async getTransaction(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
  ) {
    return this.transactionsservice.getTransaction(req.user.userId, id);
  }

  @Patch('/transactions/:id/category')
  async updateCategory(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { category: string },
  ) {
    return this.transactionsservice.updateCategory(
      req.user.userId,
      id,
      body.category,
    );
  }

  @Get('/transaction/categories')
  async getCategories(@Request() req: RequestWithUser) {
    return this.transactionsservice.getTransactionCategories(req.user.userId);
  }
}
