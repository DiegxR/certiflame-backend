import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { JwtService } from '@nestjs/jwt';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class AuthGuard extends PassportAuthGuard('jwt') {
  constructor(
    private reflector: Reflector,
    private jwtService: JwtService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const roles = this.reflector.get<string[]>(ROLES_KEY, context.getHandler());

    if (isPublic) {
      return this.attemptAuthentication(context);
    }

    // Para rutas protegidas, validar token y roles
    if (!request.headers.authorization) {
      return false;
    }

    const token = this.extractJwtFromRequest(request);
    const decoded = this.jwtService.decode(token || '') as {
      role?: string;
      sub?: string;
      email?: string;
    } | null;

    if (!decoded || !decoded.role) {
      return false;
    }

    // Validar roles si se especifican
    if (roles && roles.length > 0) {
      if (!roles.includes(decoded.role)) {
        return false;
      }
    }

    // Si pasa validación, guardar en request
    request.user = {
      ...request.user,
      role: decoded.role,
      id: decoded.sub || request.user?.id,
      email: decoded.email || request.user?.email,
    };
    request.userRole = decoded.role;

    console.log('validation ---', decoded, 'roles:', roles);

    return true;
  }

  private async attemptAuthentication(
    context: ExecutionContext,
  ): Promise<boolean> {
    try {
      const result = await super.canActivate(context);
      return result as boolean;
    } catch (error) {
      return true;
    }
  }

  private extractJwtFromRequest(request: any): string | null {
    if (!request.headers.authorization) {
      throw new UnauthorizedException('Get Token function');
    }
    const token = request.headers.authorization.split(' ')[1];
    return token;
  }
}
