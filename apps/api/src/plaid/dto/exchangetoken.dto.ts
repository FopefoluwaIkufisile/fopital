import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class ExchangeTokenDto {
  @ApiProperty({ example: 'publicToken' })
  @IsString()
  @IsNotEmpty()
  publicToken!: string;

  @ApiProperty({ example: 'accountName' })
  @IsString()
  @IsNotEmpty()
  accountName!: string;
}
