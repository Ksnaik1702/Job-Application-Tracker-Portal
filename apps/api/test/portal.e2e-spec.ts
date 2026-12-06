import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
const cookieParser = require('cookie-parser');
import { AppModule, Db } from '../src/app.module';

describe('Portal API (e2e)',()=>{
 let app:INestApplication;
 const users=new Map<string,any>();
 const database={
  user:{findUnique:jest.fn(async({where}:any)=>users.get(where.email)||null),create:jest.fn(async({data}:any)=>{const user={id:`user-${users.size+1}`,...data};users.set(data.email,user);return user})},
  application:{findMany:jest.fn(async()=>[]),create:jest.fn()}
 };
 beforeAll(async()=>{const module=await Test.createTestingModule({imports:[AppModule]}).overrideProvider(Db).useValue(database).compile();app=module.createNestApplication();app.use(cookieParser());app.setGlobalPrefix('api');app.useGlobalPipes(new ValidationPipe({whitelist:true,transform:true,forbidNonWhitelisted:true}));await app.init()});
 afterAll(async()=>{await app?.close()});
 it('registers a user and protects the application pipeline with the session cookie',async()=>{
  const email=`e2e-${Date.now()}@example.test`;
  const created=await request(app.getHttpServer()).post('/api/auth/register').send({email,password:'Long-test-password-2026',name:'E2E User'}).expect(201);
  expect(created.body.user.email).toBe(email);
  expect(created.headers['set-cookie']).toBeDefined();
  await request(app.getHttpServer()).get('/api/applications').set('Cookie',created.headers['set-cookie']).expect(200).expect([]);
  expect(database.application.findMany).toHaveBeenCalledWith(expect.objectContaining({where:{userId:expect.stringMatching(/^user-/)}}));
 });
 it('rejects invalid application payloads',async()=>{
  const email=`invalid-${Date.now()}@example.test`;
  const auth=await request(app.getHttpServer()).post('/api/auth/register').send({email,password:'Long-test-password-2026'}).expect(201);
  await request(app.getHttpServer()).post('/api/applications').set('Cookie',auth.headers['set-cookie']).send({roleTitle:''}).expect(400);
 });
});



