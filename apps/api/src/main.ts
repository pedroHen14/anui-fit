import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './shared/filters/all-exceptions.filter';
import { Env } from './config/env.schema';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get<ConfigService<Env>>(ConfigService);
  const logger = new Logger('Bootstrap');

  const port = configService.get('PORT', 3333);
  const prefix = configService.get('API_PREFIX', 'api');
  const nodeEnv = configService.get('NODE_ENV', 'development');

  app.setGlobalPrefix(prefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableCors({
    origin: true,
    credentials: true,
  });

  if (nodeEnv === 'development') {
    const config = new DocumentBuilder()
      .setTitle('anui-fit API')
      .setDescription('Backend API for anui-fit — AI-powered fitness and nutrition app')
      .setVersion('0.0.1')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    logger.log('Swagger available at http://localhost:3333/api/docs');
  }

  await app.listen(port);
  logger.log(`🚀 Server running on http://localhost:${port}/${prefix}`);
}

bootstrap().catch((error) => {
  console.error('Bootstrap error:', error);
  process.exit(1);
});
