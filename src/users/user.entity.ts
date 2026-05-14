import { Column, Entity, ObjectIdColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ObjectId } from 'mongodb';

export enum UserRole {
  SUPERADMIN = 'superadmin',
  ADMIN = 'admin',
  SUPERVISOR = 'supervisor',
  INSPECTOR = 'inspector',
}

@Entity('users')
export class User {
  @ObjectIdColumn()
  _id: ObjectId;

  @ApiProperty({ example: 'Diego', description: 'Nombre del usuario.' })
  @Column()
  @Index({ unique: true })
  name: string;

  @ApiProperty({
    example: 'diego@example.com',
    description: 'Correo electrónico del usuario.',
  })
  @Column()
  email: string;

  @ApiProperty({
    example: 'hashedpassword',
    description: 'Contraseña hasheada del usuario.',
  })
  @Column()
  password: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.ADMIN,
    description: 'Rol del usuario.',
  })
  @Column({ type: 'enum', enum: UserRole, default: UserRole.INSPECTOR })
  role: UserRole;

  @ApiProperty({
    description: 'Metadatos adicionales del usuario. Incluye límites y contadores para admins.',
    example: {
      limits: { inspectors: 10, supervisors: 5 },
      inspectors: 0,
      supervisors: 0,
    },
  })
  @Column({ type: 'json', nullable: true })
  metadata?: {
    limits?: {
      inspectors: number;
      supervisors: number;
    };
    inspectors?: number;
    supervisors?: number;
  };

  @ApiProperty({
    example: '2026-05-05T22:00:00.000Z',
    description: 'Fecha de creación del usuario.',
  })
  @Column({ type: Date, default: () => new Date() })
  createdAt: Date;

  @ApiProperty({
    example: 'active',
    description: 'Estado de la cuenta del usuario.',
  })
  @Column({ default: 'active' })
  status: string;
}
