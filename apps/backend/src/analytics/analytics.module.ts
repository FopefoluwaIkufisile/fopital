import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { TransactionsModule } from '../transactions/transactions.module';

@Module({
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
  imports: [PrismaModule, TransactionsModule],
})
export class AnalyticsModule {}
