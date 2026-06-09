import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '../../generated/prisma/enums';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateTransactionDto {
  @ApiProperty({ example: 'uber eats' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'INCOME' })
  @IsEnum(TransactionType)
  @IsNotEmpty()
  transactionType!: TransactionType;

  @ApiProperty({ example: '500', default: 500, required: true })
  @IsPositive()
  @IsNumber()
  @IsNotEmpty()
  amount!: number;

  @ApiProperty({ example: 'Food' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ example: 'createdAt' })
  @IsString()
  @IsOptional()
  createdAt?: string;
}
