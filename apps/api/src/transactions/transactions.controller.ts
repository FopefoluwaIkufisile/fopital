import { Controller, Request, Body, Param, Post, Get } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { ApiBearerAuth } from '@nestjs/swagger';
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
  @Get('/transactions')
  async getAllTransactions(@Request() req: RequestWithUser) {
    return this.transactionsservice.getAllTransactions(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/accounts/:accountId/transactions')
  async getAccountTransactions(
    @Request() req: RequestWithUser,
    @Param('accountId') accountId: string,
  ) {
    return this.transactionsservice.getTransactionsByAccount(
      req.user.userId,
      accountId,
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
