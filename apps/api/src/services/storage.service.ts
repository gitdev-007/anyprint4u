import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env.js';

export interface StorageService {
  isConfigured(): boolean;
  uploadObject(input: { key: string; body: Buffer; contentType: string }): Promise<void>;
  getSignedDownloadUrl(key: string, expiresInSeconds?: number): Promise<string>;
}

let cachedClient: S3Client | null = null;

function getS3Client(): S3Client {
  if (!cachedClient) {
    if (!env.awsEndpointUrlS3 || !env.awsAccessKeyId || !env.awsSecretAccessKey) {
      throw new Error('Object storage credentials are not configured.');
    }
    cachedClient = new S3Client({
      region: env.awsRegion,
      endpoint: env.awsEndpointUrlS3,
      forcePathStyle: true,
      credentials: {
        accessKeyId: env.awsAccessKeyId,
        secretAccessKey: env.awsSecretAccessKey,
      },
    });
  }
  return cachedClient;
}

export const neonStorageService: StorageService = {
  isConfigured(): boolean {
    return Boolean(
      env.awsEndpointUrlS3 && env.awsAccessKeyId && env.awsSecretAccessKey && env.s3Bucket,
    );
  },

  async uploadObject({ key, body, contentType }): Promise<void> {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.s3Bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  },

  async getSignedDownloadUrl(key: string, expiresInSeconds = 3600): Promise<string> {
    const client = getS3Client();
    return getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: env.s3Bucket,
        Key: key,
      }),
      { expiresIn: expiresInSeconds },
    );
  },
};
