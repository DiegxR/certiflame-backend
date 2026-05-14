import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'diego@example.com' })
  email: string;

  @ApiProperty({ example: 'password123' })
  password: string;
}