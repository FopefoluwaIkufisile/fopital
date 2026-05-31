import {
  Controller,
  Request,
  Body,
  Param,
  Post,
  Get,
  Query,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { UseGuards } from '@nestjs/common';
import { CreateTransactionDto } from './dto/createtransaction.dto';

interface RequestWithUser {
  user: { userId: string; email: string };
}

@Controller()
export class TransactionsController {
  constructor(private readonly transactionsservice: TransactionsService) {}
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('/accounts/:accountId/transactions')
  async createTransaction(
    @Request() req: RequestWithUser,
    @Body() body: CreateTransactionDto,
    @Param('accountId') accountId: string,
  ) {
    return this.transactionsservice.create(req.user.userId, accountId, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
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
  @Get('/transactions')
  async getAllTransactions(
    @Request() req: RequestWithUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('accountId') accountId?: string,
    @Query('transactionType') transactionType?: 'INCOME' | 'EXPENSE',
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.transactionsservice.getAllTransactions(
      req.user.userId,
      parseInt(page ?? '1'),
      parseInt(limit ?? '20'),
      accountId,
      transactionType,
      category,
      search,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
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

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/transactions/:id')
  async getTransaction(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
  ) {
    return this.transactionsservice.getTransaction(req.user.userId, id);
  }
}
