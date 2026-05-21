import { Controller, Request, Body, Param, Post } from '@nestjs/common';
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
  @Post('/account/:accountId/transaction')
  async createTransaction(
    @Request() req: RequestWithUser,
    @Body() body: CreateTransactionDto,
    @Param('accountId') accountId: string,
  ) {
    return this.transactionsservice.create(req.user.userId, accountId, body);
  }
}
