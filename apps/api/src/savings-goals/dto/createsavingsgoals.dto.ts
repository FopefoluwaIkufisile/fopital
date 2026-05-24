import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class CreateSavingsGoalsDto {
  @ApiProperty({ example: 'For Car', required: true })
  @IsString()
  @IsNotEmpty()
  savingGoalName!: string;

  @ApiProperty({ example: 500, required: true })
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  targetAmount!: number;

  @ApiProperty({ example: 0, required: true })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  currentAmount!: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z', required: true })
  @IsDateString()
  deadline!: string;
}
