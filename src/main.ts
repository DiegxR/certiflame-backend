import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Project Name API')
    .setDescription('API REST para manejar items y usuarios con NestJS, TypeORM y MongoDB. Incluye autenticación JWT con RBAC.')
    .setVersion('1.0')
    .addTag('auth', 'Endpoints de autenticación')
    .addTag('items', 'Gestión de items')
    .addTag('users', 'Gestión de usuarios')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tryItOutEnabled: true,
    },
    customSiteTitle: 'Project Name API Docs',
  });

  await startServer(app);
}

async function startServer(app: any) {
  let port = Number(process.env.PORT) || 3001;

  while (true) {
    try {
      await app.listen(port);
      console.log(`Application listening on port ${port}`);
      break;
    } catch (error: any) {
      if (error?.code === 'EADDRINUSE') {
        console.warn(`Port ${port} is already in use. Trying port ${port + 1}...`);
        port += 1;
        continue;
      }
      throw error;
    }
  }
}

bootstrap();
