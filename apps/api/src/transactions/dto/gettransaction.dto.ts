import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetTransactionsDto {
  @ApiPropertyOptional({ default: 1 })
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  limit?: number = 20;

  @ApiPropertyOptional()
  accountId?: string;

  @ApiPropertyOptional({ enum: ['INCOME', 'EXPENSE'] })
  transactionType?: 'INCOME' | 'EXPENSE';

  @ApiPropertyOptional()
  category?: string;

  @ApiPropertyOptional()
  search?: string;
}
