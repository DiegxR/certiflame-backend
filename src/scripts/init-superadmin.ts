import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AuthService } from '../auth/auth.service';
import { UserRole } from '../users/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const authService = app.get(AuthService);

  try {
    // Crear superadmin inicial
    await authService.register({
      name: 'Super Admin',
      email: 'superadmin@example.com',
      password: 'superadmin123',
      role: UserRole.SUPERADMIN,
    });
    console.log('Superadmin created successfully');
  } catch (error) {
    console.log('Superadmin already exists or error:', error.message);
  }

  await app.close();
}

bootstrap();