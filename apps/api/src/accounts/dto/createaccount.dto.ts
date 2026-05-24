import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateAccountDto {
  @ApiProperty({ example: 'accountName' })
  @IsString()
  @IsNotEmpty()
  accountName!: string;

  @ApiProperty({ example: 500, required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  balance?: number;
}
