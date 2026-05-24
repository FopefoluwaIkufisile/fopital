import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class UpdateAccountDto {
  @ApiProperty({ example: 'Savings Account', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  accountName?: string;

  @ApiProperty({ example: 500 })
  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  balance?: number;
}
