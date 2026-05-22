import { ApiProperty } from '@nestjs/swagger';

export class UpdateSavingsGoalsDto {
  @ApiProperty({ example: 'For Car' })
  savingGoalName?: string;

  @ApiProperty({ example: 500 })
  targetAmount?: number;

  @ApiProperty({ example: 0 })
  currentAmount?: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  deadline?: string;
}
