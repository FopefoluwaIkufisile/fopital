import { ApiProperty } from '@nestjs/swagger';

export class UpdateBudgetDto {
  @ApiProperty({ example: 'Food' })
  category!: string;

  @ApiProperty({ example: 500, required: true })
  amount!: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z', required: true })
  startAt!: string;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z', required: true })
  endAt!: string;
}
