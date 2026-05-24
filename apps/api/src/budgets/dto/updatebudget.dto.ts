import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class UpdateBudgetDto {
  @ApiProperty({ example: 'Food' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  category?: string;

  @ApiProperty({ example: 500 })
  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  amount?: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  endAt?: string;
}
