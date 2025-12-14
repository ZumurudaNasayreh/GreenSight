import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {

  const app = await NestFactory.create<NestExpressApplication>(AppModule, { cors: true });


  app.useStaticAssets(join(__dirname, '..', 'public'));


  app.enableCors({
    origin: '*',
  });

  // Swagger config
  const config = new DocumentBuilder()
    .setTitle('Items API')
    .setDescription('API for managing plants, fertilizers, and saved items')
    .setVersion('1.0')
    .addBearerAuth() // if you use JWT in AuthRolesGuard
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document); // http://localhost:5000/docs
  
  await app.listen(5000, '0.0.0.0');
}
bootstrap();
