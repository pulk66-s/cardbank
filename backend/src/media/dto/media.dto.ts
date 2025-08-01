import { IsEnum, IsOptional, IsBoolean, IsNotEmpty, IsNumber } from 'class-validator';
import { MediaType } from '../../entities/media.entity';

export class CreateMediaDto {
  @IsNotEmpty()
  filename: string;

  @IsNotEmpty()
  originalName: string;

  @IsNotEmpty()
  mimetype: string;

  @IsEnum(MediaType)
  type: MediaType;

  @IsNumber()
  size: number;

  @IsNotEmpty()
  url: string;

  @IsNotEmpty()
  bucketName: string;

  @IsNotEmpty()
  objectKey: string;

  @IsOptional()
  thumbnail?: string;

  @IsOptional()
  thumbnailObjectKey?: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsNumber()
  cardId: number;
}

export class UpdateMediaDto {
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  thumbnail?: string;
}

export class MediaResponseDto {
  id: number;
  filename: string;
  originalName: string;
  mimetype: string;
  type: MediaType;
  size: number;
  url: string;
  bucketName: string;
  objectKey: string;
  thumbnail?: string;
  thumbnailObjectKey?: string;
  isPrimary: boolean;
  cardId: number;
  createdAt: Date;
}

export class UploadResponseDto {
  success: boolean;
  media?: MediaResponseDto;
  error?: string;
}
