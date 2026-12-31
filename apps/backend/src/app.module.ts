import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { AccountsModule } from './accounts/accounts.module';
import { TransactionsModule } from './transactions/transactions.module';
import { BudgetsModule } from './budgets/budgets.module';
import { SavingsGoalsModule } from './savings-goals/savings-goals.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PlaidModule } from './plaid/plaid.module';
import * as Joi from 'joi';

@Module({
  imports: [
    AuthModule,
    PrismaModule,
    AccountsModule,
    TransactionsModule,
    BudgetsModule,
    SavingsGoalsModule,
    AnalyticsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DATABASE_URL: Joi.string().required(),
        JWT_ACCESS_SECRET: Joi.string().required(),
        JWT_REFRESH_SECRET: Joi.string().required(),
        FRONTEND_URL: Joi.string().required(),
        PLAID_CLIENT_ID: Joi.string().required(),
        PLAID_SECRET: Joi.string().required(),
        PLAID_TOKEN_ENCRYPTION_KEY: Joi.string().required(),
        PLAID_ENV: Joi.string()
          .valid('sandbox', 'development', 'production')
          .default('sandbox'),
        PORT: Joi.number().default(3001),
        ENABLE_GEMINI_CATEGORIZATION: Joi.boolean().default(false),
        GEMINI_API_KEY: Joi.string().when('ENABLE_GEMINI_CATEGORIZATION', {
          is: true,
          then: Joi.required(),
          otherwise: Joi.optional(),
        }),
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
    PlaidModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
