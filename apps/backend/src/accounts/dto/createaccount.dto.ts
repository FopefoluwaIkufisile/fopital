import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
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
  @Min(0)
  balance?: number;
}
