import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../users/user.entity';

export class RegisterLimitsDto {
  @ApiProperty({ example: 10, description: 'Límite máximo de inspectores que este admin puede crear.' })
  inspectors: number;

  @ApiProperty({ example: 5, description: 'Límite máximo de supervisores que este admin puede crear.' })
  supervisors: number;
}

export class RegisterDto {
  @ApiProperty({ example: 'Diego' })
  name: string;

  @ApiProperty({ example: 'diego@example.com' })
  email: string;

  @ApiProperty({ example: 'password123' })
  password: string;

  @ApiProperty({ enum: UserRole, example: UserRole.INSPECTOR })
  role: UserRole;

  @ApiPropertyOptional({
    example: '647e9e1f3a2f5c6b8a9d0123',
    description: 'Id del admin responsable para crear inspectores o supervisores.',
  })
  adminId?: string;

  @ApiPropertyOptional({
    type: RegisterLimitsDto,
    description: 'Límites que se asignan automáticamente a un admin al crearlo.',
  })
  limits?: RegisterLimitsDto;
}
