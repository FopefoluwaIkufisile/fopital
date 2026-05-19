import { ApiProperty } from '@nestjs/swagger';

export class UpdateAccountDto {
  @ApiProperty({ example: 'Savings Account', required: false })
  accountName?: string;

  @ApiProperty({ example: 500 })
  balance?: number;
}
