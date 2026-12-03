import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().trim().optional().default(''),
  FRONTEND_ORIGINS: z.string().trim().default('http://localhost:4321'),
  AUTH0_DOMAIN: z.string().trim().default('dev-jkflurphnrtow6o0.us.auth0.com'),
  AUTH0_AUDIENCE: z.string().trim().default('https://api.shreeprinters.com'),
  AWS_ACCESS_KEY_ID: z.string().trim().optional().default(''),
  AWS_SECRET_ACCESS_KEY: z.string().trim().optional().default(''),
  AWS_ENDPOINT_URL_S3: z.string().trim().optional().default(''),
  AWS_REGION: z.string().trim().optional().default('ap-southeast-1'),
  S3_BUCKET: z.string().trim().optional().default('artwork'),
  RAZORPAY_KEY_ID: z.string().trim().optional().default(''),
  RAZORPAY_KEY_SECRET: z.string().trim().optional().default(''),
  RAZORPAY_WEBHOOK_SECRET: z.string().trim().optional().default(''),
  RESEND_API_KEY: z.string().trim().optional().default(''),
  MAIL_FROM: z.string().trim().optional().default('Shree Printers <onboarding@resend.dev>'),
  STUDIO_ALERT_EMAIL: z.string().trim().optional().default(''),
  ADMIN_USERNAME: z.string().trim().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
  ADMIN_SESSION_SECRET: z.string().trim().optional().default(''),
  ADMIN_SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(72).default(8),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const allowedOrigins = parsed.data.FRONTEND_ORIGINS.split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

export const env = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  databaseUrl: parsed.data.DATABASE_URL,
  allowedOrigins,
  auth0Domain: parsed.data.AUTH0_DOMAIN,
  auth0Audience: parsed.data.AUTH0_AUDIENCE,
  awsAccessKeyId: parsed.data.AWS_ACCESS_KEY_ID,
  awsSecretAccessKey: parsed.data.AWS_SECRET_ACCESS_KEY,
  awsEndpointUrlS3: parsed.data.AWS_ENDPOINT_URL_S3,
  awsRegion: parsed.data.AWS_REGION,
  s3Bucket: parsed.data.S3_BUCKET,
  razorpayKeyId: parsed.data.RAZORPAY_KEY_ID,
  razorpayKeySecret: parsed.data.RAZORPAY_KEY_SECRET,
  razorpayWebhookSecret: parsed.data.RAZORPAY_WEBHOOK_SECRET,
  resendApiKey: parsed.data.RESEND_API_KEY,
  mailFrom: parsed.data.MAIL_FROM,
  studioAlertEmail: parsed.data.STUDIO_ALERT_EMAIL,
  adminUsername: parsed.data.ADMIN_USERNAME,
  adminPassword: parsed.data.ADMIN_PASSWORD,
  adminSessionSecret: parsed.data.ADMIN_SESSION_SECRET,
  adminSessionTtlHours: parsed.data.ADMIN_SESSION_TTL_HOURS,
  isProduction: parsed.data.NODE_ENV === 'production',
};
