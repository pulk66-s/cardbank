import { Module } from '@nestjs/common';
import { BucketStorageService } from './bucket-storage.service';
import { ThumbnailService } from './thumbnail.service';

@Module({
  providers: [BucketStorageService, ThumbnailService],
  exports: [BucketStorageService, ThumbnailService],
})
export class StorageModule {}
