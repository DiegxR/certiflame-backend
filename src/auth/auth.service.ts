import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../users/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: MongoRepository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return null;
  }

  async login(loginDto: LoginDto): Promise<{ access_token: string }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = {
      sub: (user as any)._id.toString(),
      email: user.email,
      username: user.name,
      role: user.role,
    };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(registerDto: RegisterDto, creator?: { id: string; role: UserRole }): Promise<User> {
    const hashedPassword: any = await bcrypt.hash(registerDto.password, 10);
    const role = registerDto.role;

    if (role === UserRole.ADMIN) {
      if (!creator || creator.role !== UserRole.SUPERADMIN) {
        throw new UnauthorizedException('Only superadmin can create admin users');
      }
      if (!registerDto.limits) {
        throw new BadRequestException('Admin limits must be provided when creating an admin');
      }

      const user = this.userRepository.create({
        ...registerDto,
        password: hashedPassword,
        metadata: {
          limits: {
            inspectors: registerDto.limits.inspectors,
            supervisors: registerDto.limits.supervisors,
          },
          inspectors: 0,
          supervisors: 0,
        },
      });
      return this.userRepository.save(user);
    }

    if (role === UserRole.SUPERVISOR || role === UserRole.INSPECTOR) {
      if (!registerDto.adminId) {
        throw new BadRequestException('adminId is required to create supervisor or inspector');
      }

      const admin = await this.userRepository.findOne({
        where: { _id: new ObjectId(registerDto.adminId), role: UserRole.ADMIN },
      });
      if (!admin) {
        throw new BadRequestException('Admin not found');
      }
      if (!admin.metadata?.limits) {
        throw new BadRequestException('Admin must have limits configured before creating users');
      }

      const countKey = role === UserRole.INSPECTOR ? 'inspectors' : 'supervisors';
      const currentCount = admin.metadata[countKey] ?? 0;
      const limit = admin.metadata.limits[countKey];

      if (limit === undefined || limit === null) {
        throw new BadRequestException(`Limit for ${countKey} is not configured for this admin`);
      }
      if (currentCount >= limit) {
        throw new BadRequestException(`Admin has reached the limit for ${countKey}`);
      }

      admin.metadata = {
        ...admin.metadata,
        [countKey]: currentCount + 1,
      };
      await this.userRepository.save(admin);

      const user = this.userRepository.create({
        ...registerDto,
        password: hashedPassword,
        metadata: undefined,
      });
      return this.userRepository.save(user);
    }

    // Superadmin and other roles may be created only by superadmin.
    if (role === UserRole.SUPERADMIN) {
      if (!creator || creator.role !== UserRole.SUPERADMIN) {
        throw new UnauthorizedException('Only superadmin can create another superadmin');
      }

      const user = this.userRepository.create({
        ...registerDto,
        password: hashedPassword,
      });
      return this.userRepository.save(user);
    }

    // Default creation for other roles if any.
    const user = this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
    });
    return this.userRepository.save(user);
  }
}
