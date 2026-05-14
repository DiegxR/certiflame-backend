import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: MongoRepository<User>,
  ) {}

  create(createUserDto: CreateUserDto, creatorRole?: UserRole) {
    if (
      createUserDto.role === UserRole.ADMIN &&
      creatorRole !== UserRole.SUPERADMIN
    ) {
      throw new UnauthorizedException('Only superadmin can create admin users');
    }
    if (
      (createUserDto.role === UserRole.SUPERVISOR ||
        createUserDto.role === UserRole.INSPECTOR) &&
      creatorRole !== UserRole.ADMIN
    ) {
      throw new UnauthorizedException(
        'Only admin can create supervisor or inspector users',
      );
    }

    const hashedPassword = bcrypt.hashSync(createUserDto.password, 10);
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      status: 'active',
      metadata:
        createUserDto.role === UserRole.ADMIN
          ? { limits: { inspectors: 0, supervisors: 0 }, inspectors: 0, supervisors: 0 }
          : undefined,
    });
    return this.userRepository.save(user);
  }

  findAll() {
    return this.userRepository.find();
  }

  async update(id: string, updateUserDto: UpdateUserDto, creatorRole?: UserRole) {
    const user = await this.userRepository.findOne({
      where: { _id: new ObjectId(id) } as any,
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Seguridad de roles al actualizar
    if (updateUserDto.role && updateUserDto.role !== user.role) {
      if (creatorRole !== UserRole.SUPERADMIN && updateUserDto.role === UserRole.ADMIN) {
        throw new UnauthorizedException('Only superadmin can promote users to admin');
      }
    }

    const { password, ...updateData } = updateUserDto;
    
    if (password) {
      user.password = bcrypt.hashSync(password, 10);
    }

    Object.assign(user, updateData);

    return this.userRepository.save(user);
  }
}
