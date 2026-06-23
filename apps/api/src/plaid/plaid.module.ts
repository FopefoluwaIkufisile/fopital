import { Module } from '@nestjs/common';
import { PlaidService } from './plaid.service';
import { PlaidController } from './plaid.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { TransactionsModule } from '../transactions/transactions.module';

@Module({
  providers: [PlaidService],
  controllers: [PlaidController],
  imports: [PrismaModule, TransactionsModule],
})
export class PlaidModule {}
