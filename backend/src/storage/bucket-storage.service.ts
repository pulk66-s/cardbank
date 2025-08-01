import { Injectable, Logger } from '@nestjs/common';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as crypto from 'crypto';
import * as path from 'path';

export interface UploadResult {
  bucketName: string;
  objectKey: string;
  url: string;
  size: number;
}

@Injectable()
export class BucketStorageService {
  private readonly logger = new Logger(BucketStorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly thumbnailBucket: string;
  private readonly endpoint: string;
  private readonly publicUrl: string;

  constructor() {
    // Configuration from environment variables
    this.bucketName = process.env.S3_BUCKET_NAME || 'cardbank-media';
    this.thumbnailBucket = process.env.S3_THUMBNAIL_BUCKET || 'cardbank-thumbnails';
    this.endpoint = process.env.S3_ENDPOINT || 'http://localhost:9000';
    this.publicUrl = process.env.S3_PUBLIC_URL || this.endpoint;

    // Initialize S3 client (MinIO compatible)
    this.s3Client = new S3Client({
      endpoint: this.endpoint,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY || 'minioadmin',
        secretAccessKey: process.env.S3_SECRET_KEY || 'minioadmin',
      },
      region: process.env.S3_REGION || 'us-east-1',
      forcePathStyle: true, // Required for MinIO
    });

    this.initializeBuckets();
  }

  private async initializeBuckets(): Promise<void> {
    try {
      await this.ensureBucketExists(this.bucketName);
      await this.ensureBucketExists(this.thumbnailBucket);
      this.logger.log('Storage buckets initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize buckets', error);
    }
  }

  private async ensureBucketExists(bucketName: string): Promise<void> {
    try {
      await this.s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));
      this.logger.log(`Bucket ${bucketName} exists`);
    } catch (error) {
      if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
        this.logger.log(`Creating bucket ${bucketName}`);
        await this.s3Client.send(new CreateBucketCommand({ Bucket: bucketName }));
        this.logger.log(`Bucket ${bucketName} created successfully`);
      } else {
        throw error;
      }
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'media'
  ): Promise<UploadResult> {
    // Generate unique object key
    const timestamp = Date.now();
    const hash = crypto.randomBytes(8).toString('hex');
    const extension = path.extname(file.originalname);
    const objectKey = `${folder}/${timestamp}_${hash}${extension}`;

    try {
      // Upload to bucket
      const uploadCommand = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        Metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
        },
      });

      await this.s3Client.send(uploadCommand);

      // Construct public URL
      const url = `${this.publicUrl}/${this.bucketName}/${objectKey}`;

      this.logger.log(`File uploaded successfully: ${objectKey}`);

      return {
        bucketName: this.bucketName,
        objectKey,
        url,
        size: file.size,
      };
    } catch (error) {
      this.logger.error(`Failed to upload file: ${error.message}`, error);
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  async uploadThumbnail(
    thumbnailBuffer: Buffer,
    originalObjectKey: string,
    mimetype: string = 'image/jpeg'
  ): Promise<UploadResult> {
    // Generate thumbnail object key based on original
    const thumbnailKey = `thumbnails/${originalObjectKey.replace(/\.[^/.]+$/, '_thumb.jpg')}`;

    try {
      const uploadCommand = new PutObjectCommand({
        Bucket: this.thumbnailBucket,
        Key: thumbnailKey,
        Body: thumbnailBuffer,
        ContentType: mimetype,
        Metadata: {
          originalKey: originalObjectKey,
          generatedAt: new Date().toISOString(),
        },
      });

      await this.s3Client.send(uploadCommand);

      const url = `${this.publicUrl}/${this.thumbnailBucket}/${thumbnailKey}`;

      this.logger.log(`Thumbnail uploaded successfully: ${thumbnailKey}`);

      return {
        bucketName: this.thumbnailBucket,
        objectKey: thumbnailKey,
        url,
        size: thumbnailBuffer.length,
      };
    } catch (error) {
      this.logger.error(`Failed to upload thumbnail: ${error.message}`, error);
      throw new Error(`Thumbnail upload failed: ${error.message}`);
    }
  }

  async deleteFile(bucketName: string, objectKey: string): Promise<void> {
    try {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
      });

      await this.s3Client.send(deleteCommand);
      this.logger.log(`File deleted successfully: ${objectKey}`);
    } catch (error) {
      this.logger.error(`Failed to delete file: ${error.message}`, error);
      throw new Error(`File deletion failed: ${error.message}`);
    }
  }

  async getSignedUrl(bucketName: string, objectKey: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
      return signedUrl;
    } catch (error) {
      this.logger.error(`Failed to generate signed URL: ${error.message}`, error);
      throw new Error(`Signed URL generation failed: ${error.message}`);
    }
  }

  async getFileBuffer(bucketName: string, objectKey: string): Promise<Buffer> {
    try {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
      });

      const response = await this.s3Client.send(command);
      const chunks: Uint8Array[] = [];
      
      if (response.Body) {
        const stream = response.Body as any;
        for await (const chunk of stream) {
          chunks.push(chunk);
        }
      }

      return Buffer.concat(chunks);
    } catch (error) {
      this.logger.error(`Failed to get file buffer: ${error.message}`, error);
      throw new Error(`File retrieval failed: ${error.message}`);
    }
  }

  getBucketInfo() {
    return {
      bucketName: this.bucketName,
      thumbnailBucket: this.thumbnailBucket,
      endpoint: this.endpoint,
      publicUrl: this.publicUrl,
    };
  }
}
