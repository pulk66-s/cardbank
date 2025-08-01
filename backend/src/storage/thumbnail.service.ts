import { Injectable, Logger } from '@nestjs/common';
import * as sharp from 'sharp';

export interface ThumbnailOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

@Injectable()
export class ThumbnailService {
  private readonly logger = new Logger(ThumbnailService.name);

  async generateImageThumbnail(
    imageBuffer: Buffer,
    options: ThumbnailOptions = {}
  ): Promise<Buffer> {
    const {
      width = 300,
      height = 300,
      quality = 80,
      format = 'jpeg'
    } = options;

    try {
      let processor = sharp(imageBuffer)
        .resize(width, height, {
          fit: 'inside',
          withoutEnlargement: true
        });

      switch (format) {
        case 'jpeg':
          processor = processor.jpeg({ quality });
          break;
        case 'png':
          processor = processor.png({ quality });
          break;
        case 'webp':
          processor = processor.webp({ quality });
          break;
      }

      const thumbnailBuffer = await processor.toBuffer();
      this.logger.log(`Generated ${format} thumbnail: ${width}x${height}`);
      
      return thumbnailBuffer;
    } catch (error) {
      this.logger.error(`Failed to generate thumbnail: ${error.message}`, error);
      throw new Error(`Thumbnail generation failed: ${error.message}`);
    }
  }

  async generateVideoThumbnail(
    videoBuffer: Buffer,
    options: ThumbnailOptions = {}
  ): Promise<Buffer> {
    // For video thumbnails, we'll use a simple approach
    // In a production system, you might want to use ffmpeg
    const {
      width = 300,
      height = 300,
      quality = 80
    } = options;

    try {
      // Create a placeholder thumbnail for videos
      const thumbnailBuffer = await sharp({
        create: {
          width,
          height,
          channels: 4,
          background: { r: 64, g: 64, b: 64, alpha: 1 }
        }
      })
      .png()
      .composite([
        {
          input: Buffer.from(`
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="#404040"/>
              <polygon points="${width/2-30},${height/2-20} ${width/2-30},${height/2+20} ${width/2+20},${height/2}" fill="white"/>
              <text x="${width/2}" y="${height/2+40}" font-family="Arial" font-size="14" fill="white" text-anchor="middle">VIDEO</text>
            </svg>
          `),
          top: 0,
          left: 0,
        }
      ])
      .jpeg({ quality })
      .toBuffer();

      this.logger.log(`Generated video placeholder thumbnail: ${width}x${height}`);
      return thumbnailBuffer;
    } catch (error) {
      this.logger.error(`Failed to generate video thumbnail: ${error.message}`, error);
      throw new Error(`Video thumbnail generation failed: ${error.message}`);
    }
  }

  async isImageFile(mimetype: string): Promise<boolean> {
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    return imageTypes.includes(mimetype);
  }

  async isVideoFile(mimetype: string): Promise<boolean> {
    const videoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/quicktime'];
    return videoTypes.includes(mimetype);
  }

  isImageFileSync(mimetype: string): boolean {
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    return imageTypes.includes(mimetype);
  }

  isVideoFileSync(mimetype: string): boolean {
    const videoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/quicktime'];
    return videoTypes.includes(mimetype);
  }

  getOptimalThumbnailOptions(fileSize: number, mimetype: string): ThumbnailOptions {
    const isVideo = this.isVideoFileSync(mimetype);
    
    if (isVideo) {
      return {
        width: 300,
        height: 300,
        quality: 80,
        format: 'jpeg'
      };
    }

    // Adjust quality based on original file size
    let quality = 80;
    if (fileSize > 5 * 1024 * 1024) { // > 5MB
      quality = 70;
    } else if (fileSize > 10 * 1024 * 1024) { // > 10MB
      quality = 60;
    }

    return {
      width: 300,
      height: 300,
      quality,
      format: 'jpeg'
    };
  }
}
