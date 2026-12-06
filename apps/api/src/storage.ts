import { S3Client, PutObjectCommand, GetObjectCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import * as path from 'path';
import * as fs from 'fs/promises';

const bucket=process.env.S3_BUCKET;
const client=process.env.S3_ENDPOINT?new S3Client({region:process.env.S3_REGION||'us-east-1',endpoint:process.env.S3_ENDPOINT,forcePathStyle:true,credentials:{accessKeyId:process.env.S3_ACCESS_KEY||'minioadmin',secretAccessKey:process.env.S3_SECRET_KEY||'minioadmin'}}):null;
const publicClient=process.env.S3_PUBLIC_ENDPOINT?new S3Client({region:process.env.S3_REGION||'us-east-1',endpoint:process.env.S3_PUBLIC_ENDPOINT,forcePathStyle:true,credentials:{accessKeyId:process.env.S3_ACCESS_KEY||'minioadmin',secretAccessKey:process.env.S3_SECRET_KEY||'minioadmin'}}):client;
export async function saveFile(file:any){const key=`${randomUUID()}-${path.basename(file.originalname)}`;if(client&&bucket){try{await client.send(new CreateBucketCommand({Bucket:bucket}))}catch(error:any){if(!['BucketAlreadyOwnedByYou','BucketAlreadyExists'].includes(error?.name))throw error}await client.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:file.buffer,ContentType:file.mimetype}));return key}const dir=path.resolve(process.env.UPLOAD_DIR||'uploads');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,key),file.buffer);return key}
export async function fileUrl(key:string){if(client&&bucket)return getSignedUrl(publicClient!,new GetObjectCommand({Bucket:bucket,Key:key}),{expiresIn:300});return path.resolve(process.env.UPLOAD_DIR||'uploads',key)}
export async function storageIsS3(){return Boolean(client&&bucket)}


