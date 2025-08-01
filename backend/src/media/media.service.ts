import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Media, MediaType } from '../entities/media.entity';
import { Card } from '../entities/card.entity';
import { CreateMediaDto, UpdateMediaDto, MediaResponseDto } from './dto/media.dto';
import { BucketStorageService } from '../storage/bucket-storage.service';
import { ThumbnailService } from '../storage/thumbnail.service';

@Injectable()
export class MediaService {
  private readonly maxFileSize = 50 * 1024 * 1024; // 50MB
  private readonly allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  private readonly allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];

  constructor(
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    @InjectRepository(Card)
    private cardRepository: Repository<Card>,
    private bucketStorageService: BucketStorageService,
    private thumbnailService: ThumbnailService,
  ) {}

  async uploadMedia(file: Express.Multer.File, cardId: number): Promise<MediaResponseDto> {
    // Validate file
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException('File size exceeds maximum limit (50MB)');
    }

    // Determine media type and validate mimetype
    let mediaType: MediaType;
    if (this.allowedImageTypes.includes(file.mimetype)) {
      mediaType = MediaType.IMAGE;
    } else if (this.allowedVideoTypes.includes(file.mimetype)) {
      mediaType = MediaType.VIDEO;
    } else {
      throw new BadRequestException('Unsupported file type');
    }

    // Verify card exists
    const card = await this.cardRepository.findOne({ where: { id: cardId } });
    if (!card) {
      throw new NotFoundException('Card not found');
    }

    try {
      // Upload to bucket
      const uploadResult = await this.bucketStorageService.uploadFile(
        file, 
        mediaType === MediaType.IMAGE ? 'images' : 'videos'
      );

      // Generate thumbnail
      let thumbnailResult: any = null;
      try {
        const thumbnailOptions = this.thumbnailService.getOptimalThumbnailOptions(file.size, file.mimetype);
        
        let thumbnailBuffer: Buffer;
        if (this.thumbnailService.isImageFileSync(file.mimetype)) {
          thumbnailBuffer = await this.thumbnailService.generateImageThumbnail(file.buffer, thumbnailOptions);
        } else {
          thumbnailBuffer = await this.thumbnailService.generateVideoThumbnail(file.buffer, thumbnailOptions);
        }

        thumbnailResult = await this.bucketStorageService.uploadThumbnail(
          thumbnailBuffer,
          uploadResult.objectKey,
          'image/jpeg'
        );
      } catch (thumbnailError) {
        console.warn('Failed to generate thumbnail:', thumbnailError.message);
        // Continue without thumbnail
      }

      // Create media record
      const createMediaDto: CreateMediaDto = {
        filename: uploadResult.objectKey.split('/').pop() || uploadResult.objectKey,
        originalName: file.originalname,
        mimetype: file.mimetype,
        type: mediaType,
        size: file.size,
        url: uploadResult.url,
        bucketName: uploadResult.bucketName,
        objectKey: uploadResult.objectKey,
        thumbnail: thumbnailResult?.url,
        thumbnailObjectKey: thumbnailResult?.objectKey,
        cardId,
        isPrimary: false
      };

      const media = this.mediaRepository.create(createMediaDto);
      const savedMedia = await this.mediaRepository.save(media);

      // If this is the first media for the card, make it primary
      const mediaCount = await this.mediaRepository.count({ where: { cardId } });
      if (mediaCount === 1) {
        await this.setPrimaryMedia(savedMedia.id);
        savedMedia.isPrimary = true;
      }

      return this.toResponseDto(savedMedia);
    } catch (error) {
      throw new BadRequestException(`Failed to upload media: ${error.message}`);
    }
  }

  async getMediaByCard(cardId: number): Promise<MediaResponseDto[]> {
    const media = await this.mediaRepository.find({
      where: { cardId },
      order: { isPrimary: 'DESC', createdAt: 'ASC' }
    });

    return media.map(this.toResponseDto);
  }

  async getMediaById(id: number): Promise<MediaResponseDto> {
    const media = await this.mediaRepository.findOne({ where: { id } });
    if (!media) {
      throw new NotFoundException('Media not found');
    }

    return this.toResponseDto(media);
  }

  async updateMedia(id: number, updateMediaDto: UpdateMediaDto): Promise<MediaResponseDto> {
    const media = await this.mediaRepository.findOne({ where: { id } });
    if (!media) {
      throw new NotFoundException('Media not found');
    }

    // If setting as primary, unset other primary media for the same card
    if (updateMediaDto.isPrimary) {
      await this.setPrimaryMedia(id);
    }

    Object.assign(media, updateMediaDto);
    const updatedMedia = await this.mediaRepository.save(media);

    return this.toResponseDto(updatedMedia);
  }

  async deleteMedia(id: number): Promise<void> {
    const media = await this.mediaRepository.findOne({ where: { id } });
    if (!media) {
      throw new NotFoundException('Media not found');
    }

    try {
      // Delete main file from bucket
      await this.bucketStorageService.deleteFile(media.bucketName, media.objectKey);
      
      // Delete thumbnail if exists
      if (media.thumbnailObjectKey) {
        const bucketInfo = this.bucketStorageService.getBucketInfo();
        await this.bucketStorageService.deleteFile(bucketInfo.thumbnailBucket, media.thumbnailObjectKey);
      }
    } catch (error) {
      console.error('Failed to delete files from bucket:', error);
    }

    // If deleting primary media, set another media as primary
    if (media.isPrimary) {
      const otherMedia = await this.mediaRepository.findOne({
        where: { cardId: media.cardId, id: { not: id } as any },
        order: { createdAt: 'ASC' }
      });
      
      if (otherMedia) {
        otherMedia.isPrimary = true;
        await this.mediaRepository.save(otherMedia);
      }
    }

    await this.mediaRepository.remove(media);
  }

  private async setPrimaryMedia(mediaId: number): Promise<void> {
    const media = await this.mediaRepository.findOne({ where: { id: mediaId } });
    if (!media) {
      throw new NotFoundException('Media not found');
    }

    // Unset all primary media for this card
    await this.mediaRepository.update(
      { cardId: media.cardId },
      { isPrimary: false }
    );

    // Set this media as primary
    await this.mediaRepository.update(mediaId, { isPrimary: true });
  }

  private toResponseDto(media: Media): MediaResponseDto {
    return {
      id: media.id,
      filename: media.filename,
      originalName: media.originalName,
      mimetype: media.mimetype,
      type: media.type,
      size: media.size,
      url: media.url,
      bucketName: media.bucketName,
      objectKey: media.objectKey,
      thumbnail: media.thumbnail,
      thumbnailObjectKey: media.thumbnailObjectKey,
      isPrimary: media.isPrimary,
      cardId: media.cardId,
      createdAt: media.createdAt,
    };
  }
}
