import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser = require('cookie-parser');
import { AppModule } from './app.module';
async function bootstrap(){
 const app=await NestFactory.create(AppModule);
 app.use(helmet()); app.use(cookieParser());
 app.enableCors({origin:process.env.WEB_ORIGIN||'http://localhost:3000',credentials:true});
 app.setGlobalPrefix('api');
 app.useGlobalPipes(new ValidationPipe({whitelist:true,transform:true,forbidNonWhitelisted:true}));
 await app.listen(Number(process.env.PORT)||3001,'0.0.0.0');
}
bootstrap();

