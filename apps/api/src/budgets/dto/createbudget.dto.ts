import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateBudgetDto {
  @ApiProperty({ example: 'Food' })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiProperty({ example: 500, required: true })
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  amount!: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z', required: true })
  @IsDateString()
  startAt!: string;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z', required: true })
  @IsDateString()
  endAt!: string;
}
