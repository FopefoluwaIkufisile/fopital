import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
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

  @ApiProperty({ example: 'accounts' })
  @IsArray()
  accounts!: {
    id: string;
    name: string;
    mask: string | null;
    type: string;
    subtype: string | null;
    verification_status?: string | null;
  }[];
}
