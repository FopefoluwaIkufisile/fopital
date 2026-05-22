import { ApiProperty } from '@nestjs/swagger';

export class CreateSavingsGoalsDto {
  @ApiProperty({ example: 'For Car', required: true })
  savingGoalName!: string;

  @ApiProperty({ example: 500, required: true })
  targetAmount!: number;

  @ApiProperty({ example: 0, required: true })
  currentAmount!: number;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z', required: true })
  deadline!: string;
}
