import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'test@test.com' })
  email!: string;

  @ApiProperty({ example: 'Password' })
  password!: string;
}
