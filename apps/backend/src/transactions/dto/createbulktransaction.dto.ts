import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateTransactionDto } from './createtransaction.dto';

export class CreateBulkTransactionDto {
  @ApiProperty({
    example: '{description, transactionType, amount, category, createdAt}',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionDto)
  transactions: CreateTransactionDto[] = [];
}
