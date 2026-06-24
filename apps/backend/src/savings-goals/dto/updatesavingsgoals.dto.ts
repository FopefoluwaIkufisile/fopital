import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNumber,
  IsString,
  IsNotEmpty,
  IsPositive,
  IsOptional,
  Min,
} from 'class-validator';

export class UpdateSavingsGoalsDto {
  @ApiProperty({ example: 'For Car' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  savingGoalName?: string;

  @ApiProperty({ example: 500 })
  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  targetAmount?: number;

  @ApiProperty({ example: 0 })
  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  currentAmount?: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  deadline?: string;
}
