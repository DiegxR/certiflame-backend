import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './decorators/public.decorator';
import { AuthGuard } from './guards/auth.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from 'src/users/user.entity';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiCreatedResponse({ description: 'Login exitoso, retorna token JWT.' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(AuthGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @Post('register')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Registrar nuevo usuario (solo autenticados)' })
  @ApiCreatedResponse({ description: 'Usuario registrado exitosamente.' })
  async register(@Body() registerDto: RegisterDto, @Request() req: any) {
    const creator = {
      id: req.user?.id,
      role: req.user?.role,
    };
    return this.authService.register(registerDto, creator);
  }
}
