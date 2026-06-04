import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { PlaidService } from './plaid.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ExchangeTokenDto } from './dto/exchangetoken.dto';

interface RequestWithUser extends Request {
  user: { userId: string; email: string };
}

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('plaid')
export class PlaidController {
  constructor(private readonly plaidService: PlaidService) {}

  @Post('create-link-token')
  async createLinkToken(@Request() req: RequestWithUser) {
    return this.plaidService.createLinkToken(req.user.userId);
  }

  @Post('exchange-token')
  async exchangeToken(
    @Request() req: RequestWithUser,
    @Body() body: ExchangeTokenDto,
  ) {
    return this.plaidService.exchangeToken(
      req.user.userId,
      body.publicToken,
      body.accountName,
    );
  }

  @Post('sync-transactions')
  async syncTransactions(
    @Request() req: RequestWithUser,
    @Body() body: { accountId: string },
  ) {
    return this.plaidService.syncTransactions(req.user.userId, body.accountId);
  }
}
