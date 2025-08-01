import * as fs from 'fs';
import * as https from 'https';
import * as path from 'path';

export class SampleMediaGenerator {
  private static readonly SAMPLE_IMAGES = [
    'https://picsum.photos/600/400?random=1',
    'https://picsum.photos/600/400?random=2',
    'https://picsum.photos/600/400?random=3',
    'https://picsum.photos/600/400?random=4',
    'https://picsum.photos/600/400?random=5',
    'https://picsum.photos/600/400?random=6',
    'https://picsum.photos/600/400?random=7',
    'https://picsum.photos/600/400?random=8',
    'https://picsum.photos/600/400?random=9',
    'https://picsum.photos/600/400?random=10'
  ];

  static async downloadSampleImage(url: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      https.get(url, (response) => {
        if (response.statusCode !== 200) {
          reject(new Error(`Failed to download image: ${response.statusCode}`));
          return;
        }

        const chunks: Buffer[] = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => resolve(Buffer.concat(chunks)));
        response.on('error', reject);
      }).on('error', reject);
    });
  }

  static createSampleVideoBuffer(): Buffer {
    // Create a simple text-based placeholder for video files
    // In a real scenario, you'd use actual video files
    const videoPlaceholder = `
      This is a placeholder for a video file.
      In a real application, this would be actual video content.
      File created at: ${new Date().toISOString()}
      Random ID: ${Math.random().toString(36).substr(2, 9)}
    `;
    
    return Buffer.from(videoPlaceholder, 'utf-8');
  }

  static generateMimeTypeForFile(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    
    switch (ext) {
      case '.jpg':
      case '.jpeg':
        return 'image/jpeg';
      case '.png':
        return 'image/png';
      case '.gif':
        return 'image/gif';
      case '.webp':
        return 'image/webp';
      case '.mp4':
        return 'video/mp4';
      case '.webm':
        return 'video/webm';
      case '.ogg':
        return 'video/ogg';
      default:
        return 'application/octet-stream';
    }
  }

  static async createSampleMediaFile(type: 'image' | 'video', index: number): Promise<{ buffer: Buffer; mimetype: string; originalName: string }> {
    if (type === 'image') {
      try {
        const imageUrl = this.SAMPLE_IMAGES[index % this.SAMPLE_IMAGES.length];
        const buffer = await this.downloadSampleImage(imageUrl);
        return {
          buffer,
          mimetype: 'image/jpeg',
          originalName: `sample_card_image_${index + 1}.jpg`
        };
      } catch (error) {
        console.warn('Failed to download sample image, using placeholder');
        // Fallback to a simple image placeholder
        const placeholderText = `Sample Image ${index + 1}\nGenerated at: ${new Date().toISOString()}`;
        return {
          buffer: Buffer.from(placeholderText, 'utf-8'),
          mimetype: 'text/plain',
          originalName: `sample_card_image_${index + 1}.txt`
        };
      }
    } else {
      const buffer = this.createSampleVideoBuffer();
      return {
        buffer,
        mimetype: 'text/plain', // Placeholder mimetype
        originalName: `sample_card_video_${index + 1}.txt`
      };
    }
  }
}
