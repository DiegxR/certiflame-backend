import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../user.entity';

export class CreateUserDto {
  @ApiProperty({ example: 'Diego' })
  name: string;

  @ApiProperty({ example: 'diego@example.com' })
  email: string;

  @ApiProperty({ example: 'password123' })
  password: string;

  @ApiProperty({ enum: UserRole, example: UserRole.INSPECTOR })
  role: UserRole;
}
