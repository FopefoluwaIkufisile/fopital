import { Module } from '@nestjs/common';
import { SavingsGoalsService } from './savings-goals.service';
import { SavingsGoalsController } from './savings-goals.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  providers: [SavingsGoalsService],
  controllers: [SavingsGoalsController],
  imports: [PrismaModule],
})
export class SavingsGoalsModule {}
