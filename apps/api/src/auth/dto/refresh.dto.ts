import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class RefreshDto {
  @ApiProperty({ example: 'token' })
  @IsString()
  @IsNotEmpty()
  token!: string;
}
