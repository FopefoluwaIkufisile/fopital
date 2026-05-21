import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '../../generated/prisma/enums';

export class CreateTransactionDto {
  @ApiProperty({ example: 'uber eats' })
  description?: string;

  @ApiProperty({ example: 'INCOME' })
  transactionType!: TransactionType;

  @ApiProperty({ example: '500', default: 500, required: true })
  amount!: number;

  @ApiProperty({ example: 'Food' })
  category?: string;
}
