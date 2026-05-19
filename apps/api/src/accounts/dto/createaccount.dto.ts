import { ApiProperty } from '@nestjs/swagger';

export class CreateAccountDto {
  @ApiProperty({ example: 'accountName' })
  accountName!: string;

  @ApiProperty({ example: 500, required: false, default: 0 })
  balance?: number;
}
